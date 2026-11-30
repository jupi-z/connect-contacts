import { createHmac, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { config } from './config.js';
import { pool, transaction } from './database.js';
import { ApiError } from './errors.js';
import { validE164, validUuid } from './validation.js';

function digest(code: string): Buffer {
  if (!config.phoneOtpPepper) throw new ApiError('unavailable', 'Phone verification is not configured.');
  return createHmac('sha256', config.phoneOtpPepper).update(code).digest();
}

export async function startPhoneVerification(accountId: string, input: unknown) {
  if (!config.smsGatewayUrl || !config.smsGatewayToken) throw new ApiError('unavailable', 'A locally operated SMS gateway is not configured.');
  const value = input as Record<string, unknown>;
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some((key) => key !== 'phone')) throw new ApiError('invalid-argument', 'phone is required.');
  const phone = validE164(value.phone, 'phone');
  const profile = await pool.query('SELECT professional_phone FROM profiles WHERE user_id=$1::uuid', [accountId]);
  if (profile.rows[0]?.professional_phone !== phone) throw new ApiError('failed-precondition', 'Verify the same professional phone saved in your profile.');
  if (!config.phoneOtpPepper) throw new ApiError('unavailable', 'Phone verification is not configured.');
  const phoneHash = createHmac('sha256', config.phoneOtpPepper).update(phone).digest();
  const windowStart = Math.floor(Date.now() / 3_600_000);
  const challengeId = randomUUID();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await transaction(async (client) => {
    const quota = await client.query(`INSERT INTO phone_verification_rate_limits (phone_hash,window_start,request_count)
      VALUES ($1,$2,1) ON CONFLICT (phone_hash) DO UPDATE SET
      window_start=EXCLUDED.window_start,
      request_count=CASE WHEN phone_verification_rate_limits.window_start=EXCLUDED.window_start THEN phone_verification_rate_limits.request_count+1 ELSE 1 END,
      updated_at=now()
      WHERE phone_verification_rate_limits.window_start<>EXCLUDED.window_start OR phone_verification_rate_limits.request_count<3
      RETURNING request_count`, [phoneHash, windowStart]);
    if (!quota.rowCount) throw new ApiError('resource-exhausted', 'Too many verification requests for this number. Try again later.');
    await client.query('UPDATE phone_verification_challenges SET consumed_at=now() WHERE user_id=$1::uuid AND consumed_at IS NULL', [accountId]);
    await client.query('INSERT INTO phone_verification_challenges (challenge_id,user_id,phone_e164,code_hmac,expires_at) VALUES ($1::uuid,$2::uuid,$3,$4,now()+interval \'10 minutes\')', [challengeId, accountId, phone, digest(code)]);
  });
  const response = await fetch(config.smsGatewayUrl, {
    method: 'POST', headers: { authorization: `Bearer ${config.smsGatewayToken}`, 'content-type': 'application/json' },
    body: JSON.stringify({ to: phone, message: `Connect Contacts verification code: ${code}` }), signal: AbortSignal.timeout(8000), redirect: 'error',
  }).catch(() => null);
  if (!response?.ok) {
    await pool.query('UPDATE phone_verification_challenges SET consumed_at=now() WHERE challenge_id=$1::uuid', [challengeId]);
    throw new ApiError('unavailable', 'The local SMS gateway did not accept the verification message.');
  }
  return { challengeId, expiresInSeconds: 600 };
}

export async function confirmPhoneVerification(accountId: string, input: unknown) {
  const value = input as Record<string, unknown>;
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some((key) => !['challengeId', 'code'].includes(key))) throw new ApiError('invalid-argument', 'challengeId and code are required.');
  if (typeof value.code !== 'string' || !/^\d{6}$/u.test(value.code)) throw new ApiError('invalid-argument', 'The verification details are invalid.');
  const challengeId = validUuid(value.challengeId, 'challengeId');
  const code = value.code;
  let incorrectCode = false;
  await transaction(async (client) => {
    const result = await client.query('SELECT * FROM phone_verification_challenges WHERE challenge_id=$1::uuid AND user_id=$2::uuid FOR UPDATE', [challengeId, accountId]);
    const challenge = result.rows[0];
    if (!challenge || challenge.consumed_at || new Date(challenge.expires_at).getTime() <= Date.now() || challenge.failed_attempts >= 5) throw new ApiError('failed-precondition', 'The verification code is expired or unavailable.');
    const expected = Buffer.from(challenge.code_hmac);
    const actual = digest(code);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      await client.query('UPDATE phone_verification_challenges SET failed_attempts=failed_attempts+1,consumed_at=CASE WHEN failed_attempts>=4 THEN now() ELSE consumed_at END WHERE challenge_id=$1::uuid', [challengeId]);
      incorrectCode = true;
      return;
    }
    const profile = await client.query('SELECT professional_phone FROM profiles WHERE user_id=$1::uuid FOR UPDATE', [accountId]);
    if (profile.rows[0]?.professional_phone !== challenge.phone_e164) throw new ApiError('failed-precondition', 'The professional phone changed; request a new code.');
    await client.query('UPDATE phone_verification_challenges SET consumed_at=now() WHERE challenge_id=$1::uuid', [challengeId]);
    await client.query('UPDATE profiles SET verified_phone_e164=$2,phone_verified_at=now(),updated_at=now() WHERE user_id=$1::uuid', [accountId, challenge.phone_e164]);
  });
  if (incorrectCode) throw new ApiError('failed-precondition', 'The verification code is incorrect.');
  return { confirmed: true };
}
