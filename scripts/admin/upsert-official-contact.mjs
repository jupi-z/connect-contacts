import { readFile } from 'node:fs/promises';
import pg from 'pg';

const args = new Map();
for (let index = 2; index < process.argv.length; index += 1) {
  const key = process.argv[index];
  const value = process.argv[index + 1];
  if (!key?.startsWith('--') || !value) throw new Error('Usage: npm run official-contact:upsert -- --file PRIVATE.json --confirm authorization-verified');
  args.set(key, value); index += 1;
}
if (args.get('--confirm') !== 'authorization-verified') throw new Error('Confirm that publication authorization was verified.');
const file = args.get('--file');
if (!file) throw new Error('Provide an authorization-checked private JSON file with --file.');
const databaseUrl = process.env.MIGRATION_DATABASE_URL;
if (!databaseUrl) throw new Error('Set MIGRATION_DATABASE_URL in the trusted operator environment.');
const entry = JSON.parse(await readFile(file, 'utf8'));
const requiredText = (value, name, max) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error(`${name} is invalid.`);
  return value.trim();
};
const stableId = requiredText(entry.stableId, 'stableId', 80).toLowerCase();
if (!/^[a-z0-9][a-z0-9._-]{0,79}$/u.test(stableId)) throw new Error('stableId is invalid.');
const sourceAuthorizationRef = requiredText(entry.sourceAuthorizationRef, 'sourceAuthorizationRef', 300);
for (const key of ['active', 'publishAuthorized']) if (typeof entry[key] !== 'boolean') throw new Error(`${key} must be a boolean.`);
if (entry.publishAuthorized && !sourceAuthorizationRef) throw new Error('Publication requires its private authorization reference.');
const optional = (value, name, max) => {
  if (value === undefined || value === null || value === '') return null;
  return requiredText(value, name, max);
};
const phone = optional(entry.professionalPhone, 'professionalPhone', 16);
if (phone && !/^\+[1-9][0-9]{7,14}$/u.test(phone)) throw new Error('professionalPhone must be E.164.');
const email = optional(entry.professionalEmail, 'professionalEmail', 254);
if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) throw new Error('professionalEmail is invalid.');
const https = (value, name) => {
  const url = optional(value, name, 300);
  if (url) {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) throw new Error(`${name} must be a credential-free HTTPS URL.`);
  }
  return url;
};
const displayName = optional(entry.displayName, 'displayName', 120);
const website = https(entry.website, 'website');
const linkedIn = https(entry.linkedIn, 'linkedIn');
if (!Number.isInteger(entry.sortOrder ?? 100) || (entry.sortOrder ?? 100) < 0 || (entry.sortOrder ?? 100) > 10000) throw new Error('sortOrder must be between 0 and 10000.');
const record = {
  stableId, label: requiredText(entry.label, 'label', 120), affiliation: requiredText(entry.affiliation, 'affiliation', 160),
  displayName, professionalPhone: phone, professionalEmail: email, website, linkedIn,
  sortOrder: Number.isInteger(entry.sortOrder) ? entry.sortOrder : 100,
  active: entry.active, publishAuthorized: entry.publishAuthorized, sourceAuthorizationRef,
};
const client = new pg.Client({ connectionString: databaseUrl, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined });
try {
  await client.connect();
  await client.query('BEGIN');
  const before = await client.query('SELECT * FROM official_contacts WHERE stable_id=$1 FOR UPDATE', [stableId]);
  const fields = ['label', 'affiliation', 'display_name', 'professional_phone', 'professional_email', 'website', 'linkedin', 'sort_order', 'active', 'publish_authorized', 'source_authorization_ref'];
  const mapped = [record.label, record.affiliation, record.displayName, record.professionalPhone, record.professionalEmail, record.website, record.linkedIn, record.sortOrder, record.active, record.publishAuthorized, record.sourceAuthorizationRef];
  const changed = before.rowCount ? fields.filter((field, index) => before.rows[0][field] !== mapped[index]) : fields;
  const result = await client.query(`INSERT INTO official_contacts (stable_id,label,affiliation,display_name,professional_phone,professional_email,website,linkedin,sort_order,active,publish_authorized,source_authorization_ref,published_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,CASE WHEN $10 AND $11 THEN now() END)
    ON CONFLICT (stable_id) DO UPDATE SET label=EXCLUDED.label,affiliation=EXCLUDED.affiliation,display_name=EXCLUDED.display_name,
    professional_phone=EXCLUDED.professional_phone,professional_email=EXCLUDED.professional_email,website=EXCLUDED.website,linkedin=EXCLUDED.linkedin,
    sort_order=EXCLUDED.sort_order,active=EXCLUDED.active,publish_authorized=EXCLUDED.publish_authorized,
    source_authorization_ref=EXCLUDED.source_authorization_ref,revision=official_contacts.revision+1,updated_at=now(),
    published_at=CASE WHEN EXCLUDED.active AND EXCLUDED.publish_authorized THEN COALESCE(official_contacts.published_at,now()) ELSE NULL END,
    withdrawn_at=CASE WHEN EXCLUDED.active AND EXCLUDED.publish_authorized THEN NULL ELSE now() END
    RETURNING revision`, [record.stableId, record.label, record.affiliation, record.displayName, record.professionalPhone,
    record.professionalEmail, record.website, record.linkedIn, record.sortOrder, record.active, record.publishAuthorized, record.sourceAuthorizationRef]);
  await client.query('INSERT INTO official_registry_audit (event_id,stable_id,action,revision,changed_fields) VALUES (gen_random_uuid(),$1,$2,$3,$4)',
    [stableId, before.rowCount ? 'updated' : 'created', result.rows[0].revision, changed]);
  await client.query('COMMIT');
  console.log(`Official contact ${stableId} saved at revision ${result.rows[0].revision}.`);
} catch (error) {
  await client.query('ROLLBACK').catch(() => undefined);
  throw error;
} finally { await client.end().catch(() => undefined); }
