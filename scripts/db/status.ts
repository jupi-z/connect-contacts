import pg from 'pg';
const connectionString = process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error('Set MIGRATION_DATABASE_URL (or DATABASE_URL) before checking migrations.');
if (process.env.NODE_ENV === 'production' && connectionString.includes('sslmode=disable')) throw new Error('Production database status must not disable TLS.');
const client = new pg.Client({ connectionString, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined });
try {
  await client.connect();
  const result = await client.query("SELECT to_regclass('public.schema_migrations') IS NOT NULL AS exists");
  if (!result.rows[0].exists) { console.log('Schema not initialized.'); process.exitCode = 1; }
  else {
    const applied = await client.query('SELECT version,applied_at FROM schema_migrations ORDER BY version');
    if (!applied.rowCount) console.log('No migrations applied.');
    else for (const row of applied.rows) console.log(`${row.version}\t${row.applied_at.toISOString()}`);
  }
} finally { await client.end().catch(() => undefined); }
