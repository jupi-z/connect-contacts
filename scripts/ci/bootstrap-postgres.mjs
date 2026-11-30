import pg from 'pg';

const adminUrl = process.env.CI_POSTGRES_ADMIN_URL;
if (!adminUrl) throw new Error('CI_POSTGRES_ADMIN_URL is required.');
const client = new pg.Client({ connectionString: adminUrl });
const literal = (value) => `'${value.replaceAll("'", "''")}'`;

try {
  await client.connect();
  const roles = [
    ['cc_migrator', 'ci_migrator'],
    ['cc_api', 'ci_api'],
    ['cc_keycloak', 'ci_keycloak'],
  ];
  for (const [name, password] of roles) {
    const exists = await client.query('SELECT 1 FROM pg_roles WHERE rolname=$1', [name]);
    if (!exists.rowCount) await client.query(`CREATE ROLE ${name} LOGIN PASSWORD ${literal(password)}`);
  }
  const databases = [
    ['connect_contacts', 'cc_migrator'],
    ['keycloak', 'cc_keycloak'],
  ];
  for (const [name, owner] of databases) {
    const exists = await client.query('SELECT 1 FROM pg_database WHERE datname=$1', [name]);
    if (!exists.rowCount) await client.query(`CREATE DATABASE ${name} OWNER ${owner}`);
  }
  await client.query('GRANT CONNECT ON DATABASE connect_contacts TO cc_api');
} finally {
  await client.end().catch(() => undefined);
}
