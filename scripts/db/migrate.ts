import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const connectionString = process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error('Set MIGRATION_DATABASE_URL (or DATABASE_URL) before applying migrations.');
if (process.env.NODE_ENV === 'production' && connectionString.includes('sslmode=disable')) throw new Error('Production migration connection must not disable TLS.');
const client = new pg.Client({ connectionString, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined });
const here = dirname(fileURLToPath(import.meta.url));
const migrations = [{ version: '001_initial_schema', path: resolve(here, '../../backend/api/migrations/001_initial_schema.sql') }];

try {
  await client.connect();
  await client.query('SELECT pg_advisory_lock(hashtext($1))', ['connect-contacts:migrations']);
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
  for (const migration of migrations) {
    const sql = await readFile(migration.path, 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const current = await client.query('SELECT checksum FROM schema_migrations WHERE version=$1', [migration.version]);
    if (current.rowCount) {
      if (current.rows[0].checksum !== checksum) throw new Error(`Applied migration ${migration.version} was modified; create a new migration instead.`);
      console.log(`${migration.version}: already applied`);
      continue;
    }
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version,checksum) VALUES ($1,$2)', [migration.version, checksum]);
      await client.query('COMMIT');
      console.log(`${migration.version}: applied`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }
} finally {
  if (client) await client.end().catch(() => undefined);
}
