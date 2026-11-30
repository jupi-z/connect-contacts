import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { createHash, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { config } from './config.js';
import { ApiError } from './errors.js';
import { pool, transaction } from './database.js';

export interface Principal {
  subject: string;
  accountId: string;
  roles: string[];
  email: string | null;
  emailVerified: boolean;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  issuedAt: number | null;
  authTime: number | null;
  lifecycle: string;
}

type KeycloakClaims = JWTPayload & {
  aud?: unknown;
  azp?: unknown;
  email?: unknown;
  email_verified?: unknown;
  phone_number?: unknown;
  phone_number_verified?: unknown;
  auth_time?: unknown;
  preferred_username?: unknown;
  name?: unknown;
  realm_access?: { roles?: unknown };
};

const jwks = createRemoteJWKSet(new URL(config.oidcJwksUrl ?? `${config.oidcIssuer}/protocol/openid-connect/certs`));

function stringClaim(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export async function ensureAccount(client: PoolClient, claims: KeycloakClaims): Promise<string> {
  const subject = stringClaim(claims.sub);
  if (!subject) throw new ApiError('unauthenticated', 'The access token has no subject.');
  const subjectHash = createHash('sha256').update(subject).digest();
  const tombstone = await client.query('SELECT 1 FROM oidc_subject_tombstones WHERE subject_hash=$1', [subjectHash]);
  if (tombstone.rowCount) throw new ApiError('failed-precondition', 'This account has been deleted.');
  const accountId = randomUUID();
  const email = stringClaim(claims.email);
  const displayName = stringClaim(claims.name) ?? stringClaim(claims.preferred_username);
  const inserted = await client.query<{ id: string; lifecycle: string }>(
    `INSERT INTO app_users (id, oidc_subject, email, display_name)
     VALUES ($1::uuid, $2, $3, $4)
     ON CONFLICT (oidc_subject) DO UPDATE SET
       email = COALESCE(EXCLUDED.email, app_users.email),
       display_name = COALESCE(EXCLUDED.display_name, app_users.display_name),
       updated_at = now()
     WHERE (EXCLUDED.email IS NOT NULL AND app_users.email IS DISTINCT FROM EXCLUDED.email)
        OR (EXCLUDED.display_name IS NOT NULL AND app_users.display_name IS DISTINCT FROM EXCLUDED.display_name)
     RETURNING id, lifecycle`,
    [accountId, subject, email, displayName],
  );
  const user = inserted.rows[0] ?? (await client.query<{ id: string; lifecycle: string }>(
    'SELECT id,lifecycle FROM app_users WHERE oidc_subject=$1', [subject],
  )).rows[0];
  if (!user) throw new ApiError('unauthenticated', 'This account is unavailable.');
  await client.query('INSERT INTO profile_consents (user_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING', [user.id]);
  return user.id;
}

export async function authenticate(authorization: string | undefined): Promise<Principal> {
  if (!authorization?.startsWith('Bearer ')) throw new ApiError('unauthenticated', 'A bearer access token is required.');
  const token = authorization.slice('Bearer '.length).trim();
  if (!token || token.length > 16384) throw new ApiError('unauthenticated', 'The access token is invalid.');
  let claims: KeycloakClaims;
  try {
    const result = await jwtVerify(token, jwks, { issuer: config.oidcIssuer, algorithms: ['RS256'] });
    claims = result.payload as KeycloakClaims;
  } catch {
    throw new ApiError('unauthenticated', 'The access token is invalid or expired.');
  }
  const audiences = typeof claims.aud === 'string' ? [claims.aud]
    : Array.isArray(claims.aud) ? claims.aud.filter((audience): audience is string => typeof audience === 'string') : [];
  if (claims.azp !== config.oidcClientId || !audiences.includes(config.oidcClientId)) {
    throw new ApiError('unauthenticated', 'The access token is for a different client or audience.');
  }
  const subject = stringClaim(claims.sub);
  if (!subject) throw new ApiError('unauthenticated', 'The access token has no subject.');
  const roles = Array.isArray(claims.realm_access?.roles)
    ? claims.realm_access.roles.filter((role): role is string => typeof role === 'string')
    : [];
  const accountId = await transaction((client) => ensureAccount(client, claims));
  const state = await pool.query<{ lifecycle: string }>('SELECT lifecycle FROM app_users WHERE id = $1::uuid', [accountId]);
  const lifecycle = state.rows[0]?.lifecycle;
  if (!lifecycle) throw new ApiError('unauthenticated', 'This account is unavailable.');
  return {
    subject,
    accountId,
    roles,
    email: stringClaim(claims.email),
    emailVerified: claims.email_verified === true,
    phoneNumber: stringClaim(claims.phone_number),
    phoneNumberVerified: claims.phone_number_verified === true,
    issuedAt: typeof claims.iat === 'number' ? claims.iat : null,
    authTime: typeof claims.auth_time === 'number' ? claims.auth_time : null,
    lifecycle,
  };
}

export function requireModerator(principal: Principal): void {
  if (!principal.roles.includes('moderator')) throw new ApiError('permission-denied', 'Moderator access required.');
}
