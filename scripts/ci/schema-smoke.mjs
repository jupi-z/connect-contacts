import assert from 'node:assert/strict';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required.');
const client = new pg.Client({ connectionString });

try {
  await client.connect();
  const relations = await client.query(`SELECT to_regclass('public.app_users') AS app_users,
    to_regclass('public.profiles') AS profiles, to_regclass('public.profile_consents') AS profile_consents,
    to_regclass('public.directory_profiles') AS directory_profiles, to_regclass('public.sync_selection') AS sync_selection`);
  for (const [name, relation] of Object.entries(relations.rows[0] ?? {})) assert.ok(relation, `Missing schema object: ${name}`);

  await client.query('BEGIN');
  try {
    const state = await client.query('SELECT directory_revision FROM system_state WHERE singleton=true');
    assert.equal(state.rowCount, 1, 'Directory generation singleton should exist.');
    const account = await client.query(`INSERT INTO app_users (id,oidc_subject) VALUES
      ('00000000-0000-4000-8000-000000000001'::uuid,'ci-schema-smoke-subject') RETURNING id`);
    const accountId = account.rows[0].id;
    await client.query(`INSERT INTO profiles (user_id,given_name,family_name,profession,professional_phone)
      VALUES ($1::uuid,'CI','Synthetic','Engineer','+243812345678')`, [accountId]);
    await client.query('INSERT INTO profile_consents (user_id) VALUES ($1::uuid)', [accountId]);
    const visible = await client.query('SELECT 1 FROM directory_profiles WHERE user_id=$1::uuid', [accountId]);
    assert.equal(visible.rowCount, 0, 'A private, unverified profile must not appear in the directory.');
    const registryWrite = await client.query("SELECT has_table_privilege(current_user,'official_contacts','INSERT') AS can_insert");
    assert.equal(registryWrite.rows[0].can_insert, false, 'API database role must not manage official registry entries.');
  } finally {
    await client.query('ROLLBACK');
  }
} finally {
  await client.end();
}

console.log('PostgreSQL schema/least-privilege smoke checks passed.');
