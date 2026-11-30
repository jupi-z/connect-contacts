import { createHash } from 'node:crypto';
import { pool, transaction } from './database.js';
import { ApiError } from './errors.js';
import { normalizeSearchText, optionalCode, record, rejectUnknownKeys, requiredText, validUuid } from './validation.js';

const PAGE_MAX = 50;
const CURSOR_MAX = 2048;

function hiddenProjection(row: Record<string, unknown>) {
  const output: Record<string, unknown> = {};
  const fields: Record<string, string> = {
    profileUid: 'user_id', revision: 'revision', displayName: 'display_name', profession: 'profession',
    sectorCode: 'sector_code', countryCode: 'country_code', provinceCode: 'province_code', cityCode: 'city_code',
    company: 'company', companyRole: 'company_role', bio: 'bio', skills: 'skills', website: 'website', linkedIn: 'linkedin', otherLinks: 'other_links',
    professionalPhone: 'professional_phone', whatsApp: 'whatsapp', professionalEmail: 'professional_email',
    professionalAddress: 'professional_address', verified: 'verified', publishedAt: 'published_at',
  };
  for (const [key, column] of Object.entries(fields)) if (row[column] !== null && row[column] !== undefined) output[key] = row[column];
  return output;
}

function cursorEncode(name: string, id: string, queryKey: string): string {
  return Buffer.from(JSON.stringify({ name, id, queryKey })).toString('base64url');
}

function cursorDecode(value: unknown, queryKey: string): { name: string; id: string } | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.length > CURSOR_MAX) throw new ApiError('invalid-argument', 'cursor is invalid.');
  try {
    const parsed = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as Record<string, unknown>;
    if (typeof parsed.name !== 'string' || typeof parsed.id !== 'string' || parsed.queryKey !== queryKey) throw new Error();
    return { name: parsed.name, id: parsed.id };
  } catch { throw new ApiError('invalid-argument', 'cursor is invalid or belongs to a different search.'); }
}

export async function searchDirectory(accountId: string, input: unknown) {
  const value = record(input ?? {}, 'request');
  rejectUnknownKeys(value, ['q', 'profession', 'sectorCode', 'provinceCode', 'cityCode', 'pageSize', 'cursor'], 'request');
  const q = normalizeSearchText(value.q === undefined || value.q === null || value.q === '' ? '' : requiredText(value.q, 'q', 100));
  const tokens = q.split(' ').filter(Boolean);
  if (tokens.some((part) => part.length < 2)) throw new ApiError('invalid-argument', 'Search terms must contain at least two characters.');
  const pageSize = value.pageSize === undefined ? 20 : value.pageSize;
  if (!Number.isInteger(pageSize) || (pageSize as number) < 1 || (pageSize as number) > PAGE_MAX) throw new ApiError('invalid-argument', `pageSize must be between 1 and ${PAGE_MAX}.`);
  const profession = value.profession ? normalizeSearchText(requiredText(value.profession, 'profession', 120)) : null;
  const filters = {
    q, profession, sectorCode: optionalCode(value.sectorCode, 'sectorCode'),
    provinceCode: optionalCode(value.provinceCode, 'provinceCode'), cityCode: optionalCode(value.cityCode, 'cityCode'),
  };
  const queryKey = createHash('sha256').update(JSON.stringify(filters)).digest('hex');
  const cursor = cursorDecode(value.cursor, queryKey);
  const args: unknown[] = [accountId];
  const where = [
    'd.user_id <> $1::uuid',
    'NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker_id=$1::uuid AND b.blocked_id=d.user_id) OR (b.blocker_id=d.user_id AND b.blocked_id=$1::uuid))',
  ];
  const add = (sql: string, val: unknown) => { args.push(val); where.push(sql.replace('?', `$${args.length}`)); };
  if (profession) add('d.profession_key = ?', profession);
  if (filters.sectorCode) add('d.sector_code = ?', filters.sectorCode);
  if (filters.provinceCode) add('d.province_code = ?', filters.provinceCode);
  if (filters.cityCode) add('d.city_code = ?', filters.cityCode);
  for (const token of tokens) add('d.search_text ILIKE ?', `%${token}%`);
  if (cursor) {
    args.push(cursor.name, cursor.id);
    where.push(`(d.display_name_lower, d.user_id::text) > ($${args.length - 1}, $${args.length})`);
  }
  args.push((pageSize as number) + 1);
  const result = await pool.query(
    `SELECT d.* FROM directory_profiles d WHERE ${where.join(' AND ')}
     ORDER BY d.display_name_lower, d.user_id::text LIMIT $${args.length}`,
    args,
  );
  const hasMore = result.rows.length > (pageSize as number);
  const rows = result.rows.slice(0, pageSize as number);
  const last = rows.at(-1);
  return {
    items: rows.map((row) => hiddenProjection(row)),
    nextCursor: hasMore && last ? cursorEncode(String(last.display_name_lower ?? ''), String(last.user_id), queryKey) : null,
  };
}

export async function getDirectoryProfile(accountId: string, targetId: unknown) {
  targetId = validUuid(targetId, 'profileUid');
  const result = await pool.query(
    `SELECT d.* FROM directory_profiles d WHERE d.user_id=$1::uuid AND d.user_id<>$2::uuid
     AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.blocker_id=$2::uuid AND b.blocked_id=d.user_id) OR (b.blocker_id=d.user_id AND b.blocked_id=$2::uuid))`,
    [targetId, accountId],
  );
  if (!result.rows[0]) throw new ApiError('not-found', 'Profile not found.');
  return hiddenProjection(result.rows[0]);
}

export async function setBlock(accountId: string, targetId: unknown, blocked: boolean) {
  targetId = validUuid(targetId, 'profileUid');
  if (targetId === accountId) throw new ApiError('invalid-argument', 'profileUid is invalid.');
  if (blocked) {
    await transaction(async (client) => {
      const target = await client.query('SELECT 1 FROM app_users WHERE id=$1::uuid AND lifecycle = \'active\'', [targetId]);
      if (!target.rowCount) throw new ApiError('not-found', 'Profile not found.');
      const inserted = await client.query('INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1::uuid,$2::uuid) ON CONFLICT DO NOTHING', [accountId, targetId]);
      if (inserted.rowCount) await client.query('UPDATE system_state SET directory_revision=directory_revision+1 WHERE singleton=true');
    });
  } else await transaction(async (client) => {
    const removed = await client.query('DELETE FROM blocks WHERE blocker_id=$1::uuid AND blocked_id=$2::uuid', [accountId, targetId]);
    if (removed.rowCount) await client.query('UPDATE system_state SET directory_revision=directory_revision+1 WHERE singleton=true');
  });
  return { blocked };
}

export async function getOfficialContacts() {
  const result = await pool.query(`SELECT stable_id AS "stableId", label, affiliation, display_name AS "displayName",
    professional_phone AS "professionalPhone", professional_email AS "professionalEmail", website, linkedin AS "linkedIn", revision
    FROM official_contacts WHERE active AND publish_authorized ORDER BY sort_order, stable_id`);
  return { items: result.rows };
}
