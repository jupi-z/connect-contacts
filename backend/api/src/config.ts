function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function bool(name: string, fallback = false): boolean {
  const value = process.env[name];
  if (value === undefined) return fallback;
  return value === 'true';
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  host: process.env.HOST ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required('DATABASE_URL'),
  migrationDatabaseUrl: process.env.MIGRATION_DATABASE_URL ?? '',
  oidcIssuer: required('OIDC_ISSUER').replace(/\/$/u, ''),
  oidcClientId: required('OIDC_CLIENT_ID'),
  oidcJwksUrl: process.env.OIDC_JWKS_URL,
  keycloakIssuer: required('KEYCLOAK_ISSUER').replace(/\/$/u, ''),
  keycloakAdminClientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID ?? 'connect-contacts-admin-api',
  keycloakAdminClientSecret: process.env.KEYCLOAK_ADMIN_CLIENT_SECRET ?? '',
  smsGatewayUrl: process.env.SMS_GATEWAY_URL ?? '',
  smsGatewayToken: process.env.SMS_GATEWAY_TOKEN ?? '',
  phoneOtpPepper: process.env.PHONE_OTP_PEPPER ?? '',
  trustedProxy: bool('TRUST_PROXY'),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? 'http://localhost:3000').split(',').map((value) => value.trim()).filter(Boolean),
} as const;

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) throw new Error('PORT must be a valid TCP port.');
if (config.nodeEnv === 'production' && config.databaseUrl.includes('sslmode=disable')) {
  throw new Error('Production DATABASE_URL must not disable TLS.');
}
if (config.nodeEnv === 'production' && (!config.oidcIssuer.startsWith('https://') || !config.keycloakIssuer.startsWith('https://'))) {
  throw new Error('Production OIDC_ISSUER and KEYCLOAK_ISSUER must use HTTPS.');
}
if (config.nodeEnv === 'production' && config.smsGatewayUrl && !config.smsGatewayUrl.startsWith('https://')) {
  throw new Error('Production SMS_GATEWAY_URL must use HTTPS.');
}
