import { createHash, randomUUID } from 'node:crypto';
import { pool, transaction } from './database.js';
import { ApiError } from './errors.js';
import type { Principal } from './auth.js';
import { record, rejectUnknownKeys, requiredText, validUuid } from './validation.js';

const reasons = ['spam', 'fake_profile', 'impersonation', 'harassment', 'other'];
const decisions = ['confirmed_violation', 'insufficient_evidence', 'duplicate', 'not_actionable'];
const suspensionReasons = ['policy_violation', 'impersonation', 'spam', 'user_appeal', 'false_positive'];

export async function reportProfile(accountId: string, input: unknown) {
  const value = record(input, 'request');
  rejectUnknownKeys(value, ['profileUid', 'reason', 'details', 'idempotencyKey'], 'request');
  const targetId = validUuid(value.profileUid, 'profileUid');
  if (targetId === accountId) throw new ApiError('invalid-argument', 'profileUid is invalid.');
  if (!reasons.includes(String(value.reason))) throw new ApiError('invalid-argument', 'reason is invalid.');
  const details = value.details === undefined || value.details === null || value.details === '' ? null : requiredText(value.details, 'details', 500);
  const key = requiredText(value.idempotencyKey, 'idempotencyKey', 64);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(key)) throw new ApiError('invalid-argument', 'idempotencyKey must be a UUID.');
  const reportId = createHash('sha256').update(`${accountId}:${key}`).digest('hex');
  try { await transaction(async (client) => {
    const existing = await client.query('SELECT 1 FROM reports WHERE report_id=$1', [reportId]);
    if (existing.rowCount) return;
      const target = await client.query('SELECT 1 FROM directory_profiles WHERE user_id=$1::uuid', [targetId]);
    if (!target.rowCount) throw new ApiError('not-found', 'Profile not found.');
    const quota = await client.query(`INSERT INTO report_rate_limits (user_id,utc_day,report_count) VALUES ($1::uuid,(now() AT TIME ZONE 'UTC')::date,1)
      ON CONFLICT (user_id,utc_day) DO UPDATE SET report_count=report_rate_limits.report_count+1,updated_at=now()
      WHERE report_rate_limits.report_count<5 RETURNING report_count`, [accountId]);
    if (!quota.rowCount) throw new ApiError('resource-exhausted', 'Daily report limit reached. Try again tomorrow.');
    await client.query(`INSERT INTO reports (report_id,idempotency_key,reporter_id,target_id,reason,details)
        VALUES ($1,$2::uuid,$3::uuid,$4::uuid,$5,$6)`, [reportId, key, accountId, targetId, value.reason, details]);
  }); } catch (error) {
    if ((error as { code?: string }).code !== '23505') throw error;
    const duplicate = await pool.query('SELECT 1 FROM reports WHERE report_id=$1', [reportId]);
    if (!duplicate.rowCount) throw error;
  }
  return { submitted: true };
}

function pageLimit(input: unknown): number {
  if (input === undefined) return 30;
  const limit = Number(input);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new ApiError('invalid-argument', 'limit must be between 1 and 50.');
  return limit;
}

export async function listModerationReports(user: Principal, statusInput: unknown, limitInput: unknown) {
  if (!user.roles.includes('moderator')) throw new ApiError('permission-denied', 'Moderator access required.');
  const status = statusInput === undefined ? 'open' : statusInput;
  if (!['open', 'in_review', 'resolved', 'dismissed'].includes(String(status))) throw new ApiError('invalid-argument', 'status is invalid.');
  const result = await pool.query(`SELECT report_id,reporter_id,target_id,reason,details,status,created_at FROM reports
    WHERE status=$1 ORDER BY created_at DESC LIMIT $2`, [status, pageLimit(limitInput)]);
  return { items: result.rows.map((row) => ({
    reportId: row.report_id,
    reporterUid: row.reporter_id,
    targetUid: row.target_id,
    reason: row.reason,
    details: row.details,
    status: row.status,
    createdAt: row.created_at,
  })) };
}

export async function listModerationAudit(user: Principal, limitInput: unknown) {
  if (!user.roles.includes('moderator')) throw new ApiError('permission-denied', 'Moderator access required.');
  const result = await pool.query('SELECT event_id,action,target_id,report_id,reason_code,decision_code,created_at FROM moderation_audit ORDER BY created_at DESC LIMIT $1', [pageLimit(limitInput)]);
  return { items: result.rows.map((row) => ({
    eventId: row.event_id,
    action: row.action,
    targetUid: row.target_id,
    reportId: row.report_id,
    reasonCode: row.reason_code,
    decisionCode: row.decision_code,
    createdAt: row.created_at,
  })) };
}

export async function resolveModerationReport(user: Principal, input: unknown) {
  if (!user.roles.includes('moderator')) throw new ApiError('permission-denied', 'Moderator access required.');
  const value = record(input, 'request');
  rejectUnknownKeys(value, ['reportId', 'status', 'decisionCode'], 'request');
  if (typeof value.reportId !== 'string' || !/^[a-f0-9]{64}$/u.test(value.reportId)) throw new ApiError('invalid-argument', 'reportId is invalid.');
  if (!['resolved', 'dismissed'].includes(String(value.status)) || !decisions.includes(String(value.decisionCode))) throw new ApiError('invalid-argument', 'status or decisionCode is invalid.');
  await transaction(async (client) => {
    const report = await client.query('SELECT status,target_id FROM reports WHERE report_id=$1 FOR UPDATE', [value.reportId]);
    if (!report.rowCount) throw new ApiError('not-found', 'Report not found.');
    if (['resolved', 'dismissed'].includes(report.rows[0].status)) throw new ApiError('failed-precondition', 'Report has already been closed.');
    await client.query('UPDATE reports SET status=$2,decision_code=$3,resolved_by=$4::uuid,resolved_at=now(),updated_at=now() WHERE report_id=$1', [value.reportId, value.status, value.decisionCode, user.accountId]);
    await client.query(`INSERT INTO moderation_audit (event_id,moderator_id,action,target_id,report_id,decision_code)
      VALUES ($1::uuid,$2::uuid,$3,$4::uuid,$5,$6)`, [randomUUID(), user.accountId, `report_${value.status}`, report.rows[0].target_id, value.reportId, value.decisionCode]);
  });
  return { resolved: true };
}

export async function setProfileSuspension(user: Principal, input: unknown) {
  if (!user.roles.includes('moderator')) throw new ApiError('permission-denied', 'Moderator access required.');
  const value = record(input, 'request');
  rejectUnknownKeys(value, ['profileUid', 'suspended', 'reasonCode'], 'request');
  const targetId = validUuid(value.profileUid, 'profileUid');
  if (typeof value.suspended !== 'boolean' || !suspensionReasons.includes(String(value.reasonCode))) throw new ApiError('invalid-argument', 'Suspension request is invalid.');
  await transaction(async (client) => {
    const profile = await client.query('SELECT lifecycle FROM app_users WHERE id=$1::uuid FOR UPDATE', [targetId]);
    if (!profile.rowCount) throw new ApiError('not-found', 'Profile not found.');
    if (profile.rows[0].lifecycle === 'deleting') throw new ApiError('failed-precondition', 'A deleting account cannot be reinstated or changed.');
    if (value.suspended === false && profile.rows[0].lifecycle !== 'suspended') throw new ApiError('failed-precondition', 'Only a suspended profile can be reinstated.');
    await client.query('UPDATE app_users SET lifecycle=$2,updated_at=now() WHERE id=$1::uuid', [targetId, value.suspended ? 'suspended' : 'active']);
    let revision: number | null = null;
    if (value.suspended) {
      const result = await client.query('UPDATE profiles SET published_at=NULL,public_revision=public_revision+1,updated_at=now() WHERE user_id=$1::uuid RETURNING public_revision', [targetId]);
      if (result.rowCount) {
        revision = result.rows[0].public_revision;
        await client.query('INSERT INTO profile_revocations (event_id,user_id,revision,reason) VALUES ($1::uuid,$2::uuid,$3,\'moderation_suspension\') ON CONFLICT DO NOTHING', [randomUUID(), targetId, revision]);
        await client.query('UPDATE system_state SET directory_revision=directory_revision+1 WHERE singleton=true');
      }
    }
    await client.query(`INSERT INTO moderation_audit (event_id,moderator_id,action,target_id,reason_code)
      VALUES ($1::uuid,$2::uuid,$3,$4::uuid,$5)`, [randomUUID(), user.accountId, value.suspended ? 'profile_suspended' : 'profile_reinstated', targetId, value.reasonCode]);
  });
  return { suspended: value.suspended };
}
