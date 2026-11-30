import { createHash } from 'node:crypto';
import { pool, transaction } from './database.js';
import { ApiError } from './errors.js';
import { optionalCode, record, rejectUnknownKeys, requireCurrentNoticeVersion, requiredBoolean, requiredStringList, requiredText, UUID_PATTERN, validUuid } from './validation.js';

const DEVICE_ID = /^[A-Za-z0-9_-]{16,64}$/u;
const BATCH_MAX = 100;
const PAGE_MAX = 100;
type Scope = { mode: 'all' } | { mode: 'city'; cityCode: string } | { mode: 'sectors'; sectorCodes: string[] } | { mode: 'selected' };

function parseScope(input: unknown): Scope {
  const scope = record(input, 'scope');
  if (scope.mode === 'all') { rejectUnknownKeys(scope, ['mode'], 'scope'); return { mode: 'all' }; }
  if (scope.mode === 'city') {
    rejectUnknownKeys(scope, ['mode', 'cityCode'], 'scope');
    const cityCode = optionalCode(scope.cityCode, 'cityCode');
    if (!cityCode) throw new ApiError('invalid-argument', 'cityCode is required for city scope.');
    return { mode: 'city', cityCode };
  }
  if (scope.mode === 'sectors') {
    rejectUnknownKeys(scope, ['mode', 'sectorCodes'], 'scope');
    const sectorCodes = requiredStringList(scope.sectorCodes, 'sectorCodes', 30, 64).map((item) => item.toLowerCase());
    if (!sectorCodes.length || sectorCodes.some((item) => !/^[a-z0-9][a-z0-9._-]*$/u.test(item))) throw new ApiError('invalid-argument', 'At least one valid sector code is required.');
    return { mode: 'sectors', sectorCodes };
  }
  if (scope.mode === 'selected') { rejectUnknownKeys(scope, ['mode'], 'scope'); return { mode: 'selected' }; }
  throw new ApiError('invalid-argument', 'scope mode must be all, city, sectors, or selected.');
}

function deviceRequest(input: unknown) {
  const value = record(input, 'request');
  const installationId = requiredText(value.installationId, 'installationId', 64);
  if (!DEVICE_ID.test(installationId)) throw new ApiError('invalid-argument', 'installationId is invalid.');
  return { value, installationId };
}

export async function saveSyncPreferences(accountId: string, input: unknown) {
  const { value, installationId } = deviceRequest(input);
  rejectUnknownKeys(value, ['installationId', 'enabled', 'scope', 'noticeVersion'], 'request');
  const enabled = requiredBoolean(value.enabled, 'enabled');
  const scope = enabled ? parseScope(value.scope) : null;
  await transaction(async (client) => {
    const previous = await client.query('SELECT * FROM sync_preferences WHERE user_id=$1::uuid AND installation_id=$2 FOR UPDATE', [accountId, installationId]);
    const row = previous.rows[0];
    const notice = enabled ? requireCurrentNoticeVersion(value.noticeVersion, 'noticeVersion') : row?.notice_version ?? null;
    await client.query(`INSERT INTO sync_preferences (user_id,installation_id,enabled,scope,notice_version,consented_at,withdrawn_at,revision)
      VALUES ($1::uuid,$2,$3,$4::jsonb,$5,CASE WHEN $3 THEN now() END,CASE WHEN $3 THEN NULL ELSE now() END,1)
      ON CONFLICT (user_id,installation_id) DO UPDATE SET enabled=EXCLUDED.enabled,scope=EXCLUDED.scope,
      notice_version=EXCLUDED.notice_version,consented_at=CASE WHEN EXCLUDED.enabled THEN now() ELSE sync_preferences.consented_at END,
      withdrawn_at=CASE WHEN EXCLUDED.enabled THEN NULL ELSE now() END,revision=sync_preferences.revision+1,updated_at=now()`,
      [accountId, installationId, enabled, scope ? JSON.stringify(scope) : null, notice]);
  });
  return { saved: true };
}

export async function updateSyncSelection(accountId: string, input: unknown) {
  const { value, installationId } = deviceRequest(input);
  rejectUnknownKeys(value, ['installationId', 'operation', 'profileUids'], 'request');
  if (!['add', 'remove', 'clear'].includes(String(value.operation))) throw new ApiError('invalid-argument', 'operation must be add, remove, or clear.');
  const operation = value.operation as 'add' | 'remove' | 'clear';
  if (operation === 'clear' && value.profileUids !== undefined) throw new ApiError('invalid-argument', 'profileUids is not accepted for clear.');
  const items = operation === 'clear' ? [] : requiredStringList(value.profileUids, 'profileUids', BATCH_MAX, 36);
  const profileUids = items.map((id) => validUuid(id, 'profileUids item'));
  if (profileUids.some((id) => id === accountId)) throw new ApiError('invalid-argument', 'profileUids contains an invalid ID.');
  return transaction(async (client) => {
    const preference = await client.query('SELECT 1 FROM sync_preferences WHERE user_id=$1::uuid AND installation_id=$2 FOR UPDATE', [accountId, installationId]);
    if (!preference.rowCount) throw new ApiError('failed-precondition', 'Save synchronization preferences before editing the selection.');
    if (operation === 'clear') {
      const result = await client.query('DELETE FROM sync_selection WHERE user_id=$1::uuid AND installation_id=$2', [accountId, installationId]);
      await client.query('UPDATE sync_preferences SET revision=revision+1,updated_at=now() WHERE user_id=$1::uuid AND installation_id=$2', [accountId, installationId]);
      return { updated: result.rowCount ?? 0 };
    }
    if (operation === 'add') {
      for (const id of profileUids) await client.query('INSERT INTO sync_selection (user_id,installation_id,profile_user_id) VALUES ($1::uuid,$2,$3::uuid) ON CONFLICT DO NOTHING', [accountId, installationId, id]);
    } else await client.query('DELETE FROM sync_selection WHERE user_id=$1::uuid AND installation_id=$2 AND profile_user_id=ANY($3::uuid[])', [accountId, installationId, profileUids]);
    await client.query('UPDATE sync_preferences SET revision=revision+1,updated_at=now() WHERE user_id=$1::uuid AND installation_id=$2', [accountId, installationId]);
    return { updated: profileUids.length };
  });
}

function decodeCursor(input: unknown, generation: string): string | null {
  if (input === undefined || input === null || input === '') return null;
  if (typeof input !== 'string' || input.length > 2048) throw new ApiError('invalid-argument', 'cursor is invalid.');
  try {
    const parsed = JSON.parse(Buffer.from(input, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (parsed.generation !== generation || typeof parsed.lastUid !== 'string' || !UUID_PATTERN.test(parsed.lastUid)) throw new Error();
    return parsed.lastUid;
  } catch { throw new ApiError('invalid-argument', 'cursor is invalid or belongs to a different sync generation.'); }
}

export async function getSyncSnapshot(accountId: string, input: unknown) {
  const { value, installationId } = deviceRequest(input);
  rejectUnknownKeys(value, ['installationId', 'cursor', 'pageSize'], 'request');
  const pageSize = value.pageSize === undefined ? 100 : value.pageSize;
  if (!Number.isInteger(pageSize) || (pageSize as number) < 1 || (pageSize as number) > PAGE_MAX) throw new ApiError('invalid-argument', `pageSize must be between 1 and ${PAGE_MAX}.`);
  const prefResult = await pool.query('SELECT * FROM sync_preferences WHERE user_id=$1::uuid AND installation_id=$2', [accountId, installationId]);
  const pref = prefResult.rows[0];
  if (!pref || !pref.enabled || !pref.scope) return { schemaVersion: 1, complete: true, generation: null, nextCursor: null, items: [], pageSize };
  const state = await pool.query('SELECT directory_revision FROM system_state WHERE singleton=true');
  const scope = parseScope(pref.scope);
  const generation = createHash('sha256').update(JSON.stringify({ accountId, installationId, revision: pref.revision, scope, directoryRevision: state.rows[0]?.directory_revision })).digest('hex').slice(0, 24);
  const lastUid = decodeCursor(value.cursor, generation);
  const args: unknown[] = [accountId, installationId];
  const where = ["d.sync_eligible=true", "d.professional_phone IS NOT NULL", "d.user_id<>$1::uuid",
    "NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker_id=$1::uuid AND b.blocked_id=d.user_id) OR (b.blocker_id=d.user_id AND b.blocked_id=$1::uuid))"];
  if (scope.mode === 'city') { args.push(scope.cityCode); where.push(`d.city_code=$${args.length}`); }
  if (scope.mode === 'sectors') { args.push(scope.sectorCodes); where.push(`d.sector_code=ANY($${args.length}::text[])`); }
  if (scope.mode === 'selected') where.push('EXISTS (SELECT 1 FROM sync_selection s WHERE s.user_id=$1::uuid AND s.installation_id=$2 AND s.profile_user_id=d.user_id)');
  if (lastUid) { args.push(lastUid); where.push(`d.user_id>$${args.length}::uuid`); }
  args.push((pageSize as number) + 1);
  const result = await pool.query(`SELECT d.user_id,d.revision,d.display_name,d.professional_phone,d.company,d.profession,d.whatsapp,d.professional_email
    FROM directory_profiles d WHERE ${where.join(' AND ')} ORDER BY d.user_id LIMIT $${args.length}`, args);
  const hasMore = result.rows.length > (pageSize as number);
  const rows = result.rows.slice(0, pageSize as number);
  const items = rows.map((row) => {
    const item: Record<string, unknown> = { uid: row.user_id, revision: row.revision, displayName: row.display_name, phone: row.professional_phone };
    const optionalFields: Array<[string, string]> = [['company', 'company'], ['profession', 'profession'], ['whatsApp', 'whatsapp'], ['professionalEmail', 'professional_email']];
    for (const [key, column] of optionalFields) if (row[column]) item[key] = row[column];
    return item;
  });
  const last = rows.at(-1);
  const nextCursor = hasMore && last ? Buffer.from(JSON.stringify({ generation, lastUid: last.user_id })).toString('base64url') : null;
  return { schemaVersion: 1, complete: !hasMore, generation, nextCursor, items, pageSize };
}
