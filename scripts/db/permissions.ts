import pg from 'pg';

const connectionString = process.env.MIGRATION_DATABASE_URL;
if (!connectionString) throw new Error('Set MIGRATION_DATABASE_URL as the schema owner before granting API permissions.');
if (process.env.NODE_ENV === 'production' && connectionString.includes('sslmode=disable')) throw new Error('Production permissions connection must not disable TLS.');
const client = new pg.Client({ connectionString, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined });
try {
  await client.connect();
  await client.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON
    app_users, profiles, profile_consents, profile_revocations, sync_preferences, sync_selection,
    blocks, reports, moderation_audit, api_rate_limits, report_rate_limits, phone_verification_challenges, phone_verification_rate_limits,
    oidc_subject_tombstones, system_state TO cc_api`);
  await client.query('GRANT SELECT ON directory_profiles, official_contacts TO cc_api');
  console.log('API role grants applied; official registry remains operator-managed.');
} finally { await client.end().catch(() => undefined); }
