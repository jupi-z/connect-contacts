import Fastify, { type FastifyRequest } from 'fastify';
import { authenticate, requireModerator, type Principal } from './auth.js';
import { config } from './config.js';
import { pool } from './database.js';
import { searchDirectory, getDirectoryProfile, setBlock, getOfficialContacts } from './directory.js';
import { errorPayload, ApiError } from './errors.js';
import { enforceRateLimit } from './rate-limit.js';
import { confirmPhoneVerification, startPhoneVerification } from './phone-verification.js';
import { getMyProfileData, publishProfileData, saveProfileConsentData, saveProfileDraftData, withdrawProfileData } from './profiles.js';
import { getSyncSnapshot, saveSyncPreferences, updateSyncSelection } from './sync.js';
import { requestAccountDeletion } from './accounts.js';
import { listModerationAudit, listModerationReports, reportProfile, resolveModerationReport, setProfileSuspension } from './moderation.js';

const app = Fastify({ logger: { redact: ['req.headers.authorization', 'req.headers.cookie'] }, bodyLimit: 1_048_576, trustProxy: config.trustedProxy });
const identity = new WeakMap<FastifyRequest, Principal>();
const healthProbeWindows = new Map<string, { windowStart: number; count: number }>();

function enforceHealthProbeRateLimit(request: FastifyRequest, reply: import('fastify').FastifyReply): boolean {
  const now = Date.now();
  const windowStart = Math.floor(now / 60_000);
  const key = request.ip;
  let window = healthProbeWindows.get(key);

  if (!window || window.windowStart !== windowStart) {
    if (healthProbeWindows.size >= 10_000) {
      const oldestKey = healthProbeWindows.keys().next().value;
      if (oldestKey) healthProbeWindows.delete(oldestKey);
    }
    window = { windowStart, count: 0 };
    healthProbeWindows.set(key, window);
  }

  window.count += 1;
  if (window.count <= 60) return true;
  reply.header('retry-after', String(60 - Math.floor((now % 60_000) / 1_000)));
  reply.code(429).send({ status: 'rate-limited' });
  return false;
}

app.addHook('onRequest', async (request, reply) => {
  const origin = request.headers.origin;
  if (origin && !config.allowedOrigins.includes(origin)) throw new ApiError('permission-denied', 'Origin is not allowed.');
  if (origin) {
    reply.header('access-control-allow-origin', origin);
    reply.header('vary', 'Origin');
    reply.header('access-control-allow-headers', 'authorization,content-type');
    reply.header('access-control-allow-methods', 'GET,POST,OPTIONS');
  }
  if (request.method === 'OPTIONS') return reply.code(204).send();
});

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof ApiError) {
    const mapped = errorPayload(error);
    return reply.code(mapped.statusCode).send(mapped.body);
  }
  if ((error as { statusCode?: number }).statusCode === 413) return reply.code(413).send({ error: { code: 'invalid-argument', message: 'Request body is too large.' } });
  requestLogger(error);
  return reply.code(500).send({ error: { code: 'internal', message: 'The request could not be completed. Try again later.' } });
});

function requestLogger(error: unknown) { app.log.error({ err: { name: error instanceof Error ? error.name : 'UnknownError' } }, 'Request failed'); }

async function principal(request: FastifyRequest, operation: string, limit: number, windowSeconds = 60): Promise<Principal> {
  let value = identity.get(request);
  if (!value) {
    value = await authenticate(request.headers.authorization);
    identity.set(request, value);
  }
  if (value.lifecycle !== 'active' && operation !== 'requestAccountDeletion') throw new ApiError('failed-precondition', 'This account is unavailable.');
  await enforceRateLimit(value.accountId, operation, limit, windowSeconds);
  return value;
}

function route(method: 'GET' | 'POST', url: string, operation: string, limit: number, handler: (request: FastifyRequest, user: Principal) => Promise<unknown>, windowSeconds = 60) {
  app.route({ method, url, handler: async (request, reply) => {
    const user = await principal(request, operation, limit, windowSeconds);
    return reply.send(await handler(request, user));
  } });
}

app.get('/health/live', async () => ({ status: 'ok' }));
app.get('/health/ready', async (request, reply) => {
  if (!enforceHealthProbeRateLimit(request, reply)) return;
  try { await pool.query('SELECT 1'); return { status: 'ready' }; }
  catch { return reply.code(503).send({ status: 'unavailable' }); }
});

const cleanupTimer = setInterval(() => {
  void Promise.all([
    pool.query("DELETE FROM phone_verification_challenges WHERE created_at < now() - interval '1 day'"),
    pool.query("DELETE FROM phone_verification_rate_limits WHERE window_start < floor(extract(epoch from now()) / 3600)::bigint - 1"),
    pool.query("DELETE FROM report_rate_limits WHERE utc_day < (now() AT TIME ZONE 'UTC')::date - 7"),
  ]).catch(() => app.log.warn('Scheduled data cleanup failed'));
}, 60 * 60 * 1000);
cleanupTimer.unref();
route('GET', '/v1/me/profile', 'getMyProfile', 60, async (_request, user) => getMyProfileData(user.accountId));
route('POST', '/v1/me/profile', 'saveProfileDraft', 30, async (request, user) => saveProfileDraftData(user.accountId, request.body));
route('POST', '/v1/me/consent', 'savePrivacyChoices', 20, async (request, user) => { await saveProfileConsentData(user.accountId, request.body); return { saved: true }; });
route('POST', '/v1/me/profile/publish', 'publishProfile', 10, async (_request, user) => publishProfileData(user.accountId));
route('POST', '/v1/me/profile/withdraw', 'withdrawProfile', 10, async (_request, user) => withdrawProfileData(user.accountId));
route('POST', '/v1/me/phone-verification/start', 'startPhoneVerification', 3, async (request, user) => startPhoneVerification(user.accountId, request.body));
route('POST', '/v1/me/phone-verification/confirm', 'confirmPhoneVerification', 5, async (request, user) => confirmPhoneVerification(user.accountId, request.body));
route('POST', '/v1/directory/search', 'searchDirectory', 60, async (request, user) => searchDirectory(user.accountId, request.body));
route('GET', '/v1/directory/:profileUid', 'getDirectoryProfile', 60, async (request, user) => getDirectoryProfile(user.accountId, (request.params as { profileUid: string }).profileUid));
route('GET', '/v1/official-contacts', 'getOfficialContacts', 60, async () => getOfficialContacts());
route('POST', '/v1/blocks', 'blockProfile', 30, async (request, user) => setBlock(user.accountId, (request.body as Record<string, unknown>)?.profileUid, true));
route('POST', '/v1/blocks/remove', 'unblockProfile', 30, async (request, user) => setBlock(user.accountId, (request.body as Record<string, unknown>)?.profileUid, false));
route('POST', '/v1/sync/preferences', 'saveSyncPreferences', 20, async (request, user) => saveSyncPreferences(user.accountId, request.body));
route('POST', '/v1/sync/selection', 'updateSyncSelection', 30, async (request, user) => updateSyncSelection(user.accountId, request.body));
route('POST', '/v1/sync/snapshot', 'getSyncSnapshot', 30, async (request, user) => getSyncSnapshot(user.accountId, request.body));
route('POST', '/v1/reports', 'reportProfile', 10, async (request, user) => reportProfile(user.accountId, request.body));
route('POST', '/v1/me/delete', 'requestAccountDeletion', 3, async (request, user) => requestAccountDeletion(user, request.body), 3600);

route('GET', '/v1/moderation/reports', 'listModerationReports', 60, async (request, user) => {
  requireModerator(user);
  const query = request.query as { status?: string; limit?: string };
  return listModerationReports(user, query.status, query.limit);
});
route('GET', '/v1/moderation/audit', 'listModerationAudit', 60, async (request, user) => {
  const query = request.query as { limit?: string };
  return listModerationAudit(user, query.limit);
});
route('POST', '/v1/moderation/reports/resolve', 'resolveModerationReport', 30, async (request, user) => resolveModerationReport(user, request.body));
route('POST', '/v1/moderation/profiles/suspension', 'setProfileSuspension', 30, async (request, user) => setProfileSuspension(user, request.body));

app.listen({ host: config.host, port: config.port }).then(() => app.log.info('Connect Contacts API listening')).catch((error: unknown) => { app.log.error({ err: error }, 'API failed to start'); process.exitCode = 1; });

process.on('SIGTERM', () => { clearInterval(cleanupTimer); void app.close().finally(() => pool.end()); });
process.on('SIGINT', () => { clearInterval(cleanupTimer); void app.close().finally(() => pool.end()); });
