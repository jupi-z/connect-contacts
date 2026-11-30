import { createHash } from 'node:crypto';
import { pool, transaction } from './database.js';
import { ApiError } from './errors.js';
import { config } from './config.js';
import { record, rejectUnknownKeys, requiredText } from './validation.js';
import type { Principal } from './auth.js';

const deletionConfirmation = 'DELETE MY ACCOUNT';

async function deleteKeycloakIdentity(subject: string): Promise<void> {
  if (!config.keycloakAdminClientSecret) throw new ApiError('unavailable', 'Keycloak account administration is not configured.');
  const tokenResponse = await fetch(`${config.keycloakIssuer}/protocol/openid-connect/token`, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: config.keycloakAdminClientId, client_secret: config.keycloakAdminClientSecret }),
    signal: AbortSignal.timeout(8000), redirect: 'error',
  }).catch(() => null);
  if (!tokenResponse?.ok) throw new ApiError('unavailable', 'Keycloak account administration could not be reached.');
  const token = await tokenResponse.json() as { access_token?: unknown };
  if (typeof token.access_token !== 'string') throw new ApiError('unavailable', 'Keycloak account administration returned an invalid response.');
  const deleteResponse = await fetch(`${config.keycloakIssuer}/admin/realms/connect-contacts/users/${encodeURIComponent(subject)}`, {
    method: 'DELETE', headers: { authorization: `Bearer ${token.access_token}` }, signal: AbortSignal.timeout(8000), redirect: 'error',
  }).catch(() => null);
  if (!deleteResponse || (deleteResponse.status !== 204 && deleteResponse.status !== 404)) throw new ApiError('unavailable', 'Keycloak could not remove the account identity.');
}

export async function requestAccountDeletion(user: Principal, input: unknown) {
  const value = record(input, 'request');
  rejectUnknownKeys(value, ['confirmation'], 'request');
  if (requiredText(value.confirmation, 'confirmation', 32) !== deletionConfirmation) throw new ApiError('failed-precondition', 'Confirm account deletion to continue.');
  if (!config.keycloakAdminClientSecret) throw new ApiError('unavailable', 'Keycloak account administration is not configured.');
  const state = await pool.query('SELECT lifecycle FROM app_users WHERE id=$1::uuid', [user.accountId]);
  if (!state.rows[0]) return { deleted: true };
  const alreadyDeleting = state.rows[0].lifecycle === 'deleting';
  const now = Math.floor(Date.now() / 1000);
  if (!alreadyDeleting && (user.authTime === null || now - user.authTime > 300 || user.authTime > now + 60)) throw new ApiError('failed-precondition', 'Reauthenticate before deleting your account.');

  await transaction(async (client) => {
    const row = await client.query('SELECT lifecycle FROM app_users WHERE id=$1::uuid FOR UPDATE', [user.accountId]);
    if (!row.rows[0]) return;
    if (row.rows[0].lifecycle !== 'deleting') {
      await client.query("UPDATE app_users SET lifecycle='deleting',updated_at=now() WHERE id=$1::uuid", [user.accountId]);
      await client.query(`UPDATE profile_consents SET list_in_directory=false,share_for_sync=false,share_phone=false,share_whatsapp=false,
        share_email=false,share_professional_address=false,withdrawn_at=now(),updated_at=now() WHERE user_id=$1::uuid`, [user.accountId]);
      const revision = await client.query('UPDATE profiles SET published_at=NULL,public_revision=public_revision+1,updated_at=now() WHERE user_id=$1::uuid RETURNING public_revision', [user.accountId]);
      if (revision.rowCount) {
        await client.query('INSERT INTO profile_revocations (event_id,user_id,revision,reason) VALUES (gen_random_uuid(),$1::uuid,$2,\'account_deletion_requested\')', [user.accountId, revision.rows[0].public_revision]);
        await client.query('UPDATE system_state SET directory_revision=directory_revision+1 WHERE singleton=true');
      }
    }
  });

  await deleteKeycloakIdentity(user.subject);
  await transaction(async (client) => {
    await client.query('INSERT INTO oidc_subject_tombstones (subject_hash) VALUES ($1) ON CONFLICT DO NOTHING', [createHash('sha256').update(user.subject).digest()]);
    await client.query('DELETE FROM reports WHERE reporter_id=$1::uuid', [user.accountId]);
    await client.query('UPDATE reports SET target_id=NULL,details=NULL WHERE target_id=$1::uuid', [user.accountId]);
    await client.query(`UPDATE moderation_audit SET moderator_id=NULL,reason_code=NULL,decision_code=NULL
      WHERE moderator_id=$1::uuid`, [user.accountId]);
    await client.query('DELETE FROM app_users WHERE id=$1::uuid', [user.accountId]);
  });
  return { deleted: true };
}
