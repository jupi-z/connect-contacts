import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { pool, transaction } from './database.js';
import { ApiError } from './errors.js';
import {
  DataRecord,
  optionalCode,
  optionalEmail,
  optionalHttpsUrl,
  optionalText,
  record,
  requireCurrentNoticeVersion,
  rejectUnknownKeys,
  requiredBoolean,
  requiredHttpsUrl,
  requiredText,
  normalizeSearchText,
  validE164,
} from './validation.js';

const profileKeys = [
  'givenName', 'familyName', 'postnom', 'displayName', 'profession', 'sectorCode', 'company', 'companyRole', 'bio',
  'skills', 'countryCode', 'provinceCode', 'cityCode', 'professionalPhone', 'whatsApp', 'professionalEmail',
  'professionalAddress', 'website', 'linkedIn', 'otherLinks',
] as const;

type ProfileKey = (typeof profileKeys)[number];
type Profile = Record<ProfileKey, string | string[] | null>;

const emptyProfile: Profile = {
  givenName: null, familyName: null, postnom: null, displayName: null, profession: null, sectorCode: null, company: null,
  companyRole: null, bio: null, skills: [], countryCode: null, provinceCode: null, cityCode: null,
  professionalPhone: null, whatsApp: null, professionalEmail: null, professionalAddress: null, website: null,
  linkedIn: null, otherLinks: [],
};

const dbFields: Record<ProfileKey, string> = {
  givenName: 'given_name', familyName: 'family_name', postnom: 'postnom', displayName: 'display_name', profession: 'profession',
  sectorCode: 'sector_code', company: 'company', companyRole: 'company_role', bio: 'bio', skills: 'skills', countryCode: 'country_code',
  provinceCode: 'province_code', cityCode: 'city_code', professionalPhone: 'professional_phone', whatsApp: 'whatsapp',
  professionalEmail: 'professional_email', professionalAddress: 'professional_address', website: 'website', linkedIn: 'linkedin',
  otherLinks: 'other_links',
};

const consentDefaults = {
  listInDirectory: false,
  shareForSync: false,
  sharedFields: { phone: false, whatsApp: false, email: false, professionalAddress: false },
  noticeVersion: null,
};

function profileFromRow(row: Record<string, unknown> | undefined): Profile {
  if (!row) return { ...emptyProfile, skills: [], otherLinks: [] };
  return {
    givenName: row.given_name as string | null,
    familyName: row.family_name as string | null,
    postnom: row.postnom as string | null,
    displayName: row.display_name as string | null,
    profession: row.profession as string | null,
    sectorCode: row.sector_code as string | null,
    company: row.company as string | null,
    companyRole: row.company_role as string | null,
    bio: row.bio as string | null,
    skills: (row.skills as string[] | null) ?? [],
    countryCode: row.country_code as string | null,
    provinceCode: row.province_code as string | null,
    cityCode: row.city_code as string | null,
    professionalPhone: row.professional_phone as string | null,
    whatsApp: row.whatsapp as string | null,
    professionalEmail: row.professional_email as string | null,
    professionalAddress: row.professional_address as string | null,
    website: row.website as string | null,
    linkedIn: row.linkedin as string | null,
    otherLinks: (row.other_links as string[] | null) ?? [],
  };
}

function parseProfilePatch(input: unknown): Partial<Profile> {
  const value = record(input, 'profile');
  rejectUnknownKeys(value, profileKeys, 'profile');
  const output: Partial<Profile> = {};
  for (const [key, raw] of Object.entries(value) as Array<[ProfileKey, unknown]>) {
    switch (key) {
      case 'givenName':
      case 'familyName':
      case 'profession':
        output[key] = requiredText(raw, key, 120);
        break;
      case 'sectorCode':
      case 'countryCode':
      case 'provinceCode':
      case 'cityCode':
        output[key] = optionalCode(raw, key);
        break;
      case 'professionalPhone':
      case 'whatsApp':
        output[key] = raw === null || raw === '' ? null : validE164(raw, key);
        break;
      case 'professionalEmail':
        output[key] = optionalEmail(raw, key);
        break;
      case 'skills':
      case 'otherLinks':
        if (!Array.isArray(raw) || raw.length > (key === 'skills' ? 20 : 5)) {
          throw new ApiError('invalid-argument', `${key} has too many entries.`);
        }
        output[key] = raw.map((item, index) => key === 'skills'
          ? requiredText(item, `${key}[${index}]`, 60)
          : requiredHttpsUrl(item, `${key}[${index}]`, 300));
        break;
      case 'website':
      case 'linkedIn':
        output[key] = optionalHttpsUrl(raw, key, 300);
        break;
      case 'postnom':
      case 'displayName':
      case 'company':
      case 'companyRole':
        output[key] = optionalText(raw, key, 120);
        break;
      case 'bio':
        output[key] = optionalText(raw, key, 500);
        break;
      case 'professionalAddress':
        output[key] = optionalText(raw, key, 250);
        break;
    }
  }
  return output;
}

function publishable(profile: Profile): boolean {
  return ['givenName', 'familyName', 'profession', 'sectorCode', 'countryCode', 'provinceCode', 'cityCode', 'professionalPhone']
    .every((key) => Boolean(profile[key as keyof Profile]));
}

function searchText(profile: Profile): string {
  return normalizeSearchText([profile.displayName, profile.givenName, profile.familyName, profile.profession, profile.company]
    .filter((part): part is string => typeof part === 'string').join(' '));
}

function profileDisplayNameLower(profile: Profile): string {
  const name = typeof profile.displayName === 'string' && profile.displayName.trim()
    ? profile.displayName
    : [profile.givenName, profile.familyName].filter((part): part is string => typeof part === 'string' && Boolean(part)).join(' ');
  return normalizeSearchText(name);
}

async function nextRevision(client: PoolClient, accountId: string): Promise<number> {
  const result = await client.query<{ public_revision: number }>(
    'UPDATE profiles SET public_revision = public_revision + 1, updated_at = now() WHERE user_id = $1::uuid RETURNING public_revision',
    [accountId],
  );
  return result.rows[0]?.public_revision ?? 1;
}

async function recordDirectoryChange(client: PoolClient, accountId: string, revision: number, reason: string): Promise<void> {
  await client.query('INSERT INTO profile_revocations (event_id, user_id, revision, reason) VALUES ($1::uuid, $2::uuid, $3, $4)', [
    randomUUID(), accountId, revision, reason,
  ]);
  await client.query('UPDATE system_state SET directory_revision = directory_revision + 1 WHERE singleton');
}

export async function getMyProfileData(accountId: string): Promise<DataRecord> {
  const result = await pool.query(
    `SELECT p.*, c.list_in_directory, c.share_for_sync, c.share_phone, c.share_whatsapp, c.share_email,
            c.share_professional_address, c.notice_version, c.consented_at, c.withdrawn_at, u.lifecycle
       FROM app_users u LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN profile_consents c ON c.user_id = u.id WHERE u.id = $1::uuid`,
    [accountId],
  );
  const row = result.rows[0];
  if (!row) throw new ApiError('not-found', 'Account not found.');
  const hasProfile = row.public_revision !== null && row.public_revision !== undefined;
  return {
    schemaVersion: 1,
    profile: profileFromRow(hasProfile ? row : undefined),
    consent: hasProfile && row.notice_version !== null ? {
      listInDirectory: row.list_in_directory,
      shareForSync: row.share_for_sync,
      sharedFields: {
        phone: row.share_phone,
        whatsApp: row.share_whatsapp,
        email: row.share_email,
        professionalAddress: row.share_professional_address,
      },
      noticeVersion: row.notice_version,
      acceptedAt: row.consented_at,
      withdrawnAt: row.withdrawn_at,
    } : consentDefaults,
    phoneVerified: Boolean(row.phone_verified_at && row.verified_phone_e164 === row.professional_phone),
    lifecycle: row.lifecycle,
    updatedAt: row.updated_at ?? null,
  };
}

export async function saveProfileDraftData(accountId: string, input: unknown): Promise<{ phoneVerificationReset: boolean }> {
  const patch = parseProfilePatch(input);
  if (Object.keys(patch).length === 0) throw new ApiError('invalid-argument', 'profile must contain at least one field.');
  return transaction(async (client) => {
    await client.query('INSERT INTO profiles (user_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING', [accountId]);
    const currentResult = await client.query('SELECT * FROM profiles WHERE user_id = $1::uuid FOR UPDATE', [accountId]);
    const current = currentResult.rows[0] as Record<string, unknown>;
    const previous = profileFromRow(current);
    const merged = { ...previous, ...patch };
    const phoneChanged = Object.hasOwn(patch, 'professionalPhone') && patch.professionalPhone !== previous.professionalPhone;
    const assignments: string[] = [];
    const values: unknown[] = [];
    for (const [key, value] of Object.entries(patch) as Array<[ProfileKey, string | string[] | null]>) {
      values.push(value);
      assignments.push(`${dbFields[key]} = $${values.length}`);
    }
    values.push(searchText(merged));
    assignments.push(`search_text = $${values.length}`);
    values.push(profileDisplayNameLower(merged));
    assignments.push(`display_name_lower = $${values.length}`);
    values.push(normalizeSearchText(typeof merged.profession === 'string' ? merged.profession : ''));
    assignments.push(`profession_key = $${values.length}`);
    if (phoneChanged) {
      assignments.push('verified_phone_e164 = NULL', 'phone_verified_at = NULL');
    }
    values.push(accountId);
    assignments.push('updated_at = now()');
    await client.query(`UPDATE profiles SET ${assignments.join(', ')} WHERE user_id = $${values.length}::uuid`, values);
    let stillPublished = current.published_at !== null;
    if (stillPublished && (phoneChanged || !publishable(merged))) {
      const revision = await nextRevision(client, accountId);
      await client.query('UPDATE profiles SET published_at = NULL WHERE user_id = $1::uuid', [accountId]);
      await recordDirectoryChange(client, accountId, revision, phoneChanged ? 'phone_changed' : 'profile_publication_no_longer_valid');
      stillPublished = false;
    } else if (stillPublished) {
      const revision = await nextRevision(client, accountId);
      await recordDirectoryChange(client, accountId, revision, 'profile_updated');
    }
    return { phoneVerificationReset: phoneChanged };
  });
}

export async function saveProfileConsentData(accountId: string, input: unknown): Promise<void> {
  const value = record(input, 'consent');
  rejectUnknownKeys(value, ['listInDirectory', 'shareForSync', 'sharedFields', 'noticeVersion'], 'consent');
  const fields = record(value.sharedFields, 'sharedFields');
  rejectUnknownKeys(fields, ['phone', 'whatsApp', 'email', 'professionalAddress'], 'sharedFields');
  const choices = {
    listInDirectory: requiredBoolean(value.listInDirectory, 'listInDirectory'),
    shareForSync: requiredBoolean(value.shareForSync, 'shareForSync'),
    phone: requiredBoolean(fields.phone, 'sharedFields.phone'),
    whatsApp: requiredBoolean(fields.whatsApp, 'sharedFields.whatsApp'),
    email: requiredBoolean(fields.email, 'sharedFields.email'),
    professionalAddress: requiredBoolean(fields.professionalAddress, 'sharedFields.professionalAddress'),
  };
  const anyOptIn = Object.values(choices).some(Boolean);
  await transaction(async (client) => {
    await client.query('INSERT INTO profiles (user_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING', [accountId]);
    await client.query('INSERT INTO profile_consents (user_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING', [accountId]);
    const result = await client.query(
      `SELECT p.published_at, p.public_revision, p.*,
              c.list_in_directory, c.share_for_sync, c.share_phone, c.share_whatsapp, c.share_email,
              c.share_professional_address, c.notice_version, c.consented_at
         FROM profiles p JOIN profile_consents c ON c.user_id = p.user_id
        WHERE p.user_id = $1::uuid FOR UPDATE OF p, c`, [accountId],
    );
    const row = result.rows[0] as Record<string, unknown>;
    const addsConsent = (choices.listInDirectory && row.list_in_directory !== true)
      || (choices.shareForSync && row.share_for_sync !== true)
      || (choices.phone && row.share_phone !== true)
      || (choices.whatsApp && row.share_whatsapp !== true)
      || (choices.email && row.share_email !== true)
      || (choices.professionalAddress && row.share_professional_address !== true);
    const needsNotice = anyOptIn && (addsConsent || !row.notice_version);
    const noticeVersion = needsNotice
      ? requireCurrentNoticeVersion(value.noticeVersion, 'noticeVersion')
      : row.notice_version;
    const consentedAt = needsNotice ? new Date() : row.consented_at;
    await client.query(
      `UPDATE profile_consents SET list_in_directory=$2, share_for_sync=$3, share_phone=$4,
        share_whatsapp=$5, share_email=$6, share_professional_address=$7,
        notice_version=$8, consented_at=$9, withdrawn_at=$10, updated_at=now()
       WHERE user_id=$1::uuid`,
      [accountId, choices.listInDirectory, choices.shareForSync, choices.phone, choices.whatsApp, choices.email,
        choices.professionalAddress, noticeVersion, consentedAt, anyOptIn ? null : new Date()],
    );
    if (row.published_at !== null && row.published_at !== undefined) {
      const profile = profileFromRow(row);
      const hasValidPhone = row.phone_verified_at && row.verified_phone_e164 === profile.professionalPhone;
      if (!choices.listInDirectory || !publishable(profile) || !hasValidPhone) {
        const revision = await nextRevision(client, accountId);
        await client.query('UPDATE profiles SET published_at=NULL WHERE user_id=$1::uuid', [accountId]);
        await recordDirectoryChange(client, accountId, revision, choices.listInDirectory ? 'consent_updated_invalid_profile' : 'consent_withdrawn');
      } else {
        const revision = await nextRevision(client, accountId);
        await recordDirectoryChange(client, accountId, revision, 'consent_updated');
      }
    }
  });
}

export async function confirmLinkedPhoneData(accountId: string, verifiedPhone: unknown): Promise<void> {
  const phone = validE164(verifiedPhone, 'verified phone');
  await transaction(async (client) => {
    const result = await client.query('SELECT professional_phone FROM profiles WHERE user_id=$1::uuid FOR UPDATE', [accountId]);
    if (result.rows[0]?.professional_phone !== phone) {
      throw new ApiError('failed-precondition', 'Verify the same professional phone saved in your profile.');
    }
    await client.query('UPDATE profiles SET verified_phone_e164=$2, phone_verified_at=now(), updated_at=now() WHERE user_id=$1::uuid', [accountId, phone]);
  });
}

export async function publishProfileData(accountId: string): Promise<{ revision: number }> {
  return transaction(async (client) => {
    const result = await client.query(
      `SELECT p.*, c.list_in_directory, u.lifecycle FROM profiles p JOIN profile_consents c ON c.user_id=p.user_id
        JOIN app_users u ON u.id=p.user_id WHERE p.user_id=$1::uuid FOR UPDATE OF p, c, u`, [accountId],
    );
    const row = result.rows[0] as Record<string, unknown> | undefined;
    if (!row || row.lifecycle !== 'active') throw new ApiError('failed-precondition', 'This profile cannot be published.');
    const profile = profileFromRow(row);
    if (!publishable(profile)) throw new ApiError('failed-precondition', 'Complete all required profile fields before publishing.');
    if (!row.phone_verified_at || row.verified_phone_e164 !== profile.professionalPhone) {
      throw new ApiError('failed-precondition', 'Verify the professional phone before publishing.');
    }
    if (row.list_in_directory !== true) throw new ApiError('failed-precondition', 'Enable directory publication before publishing.');
    const revision = await nextRevision(client, accountId);
    await client.query('UPDATE profiles SET published_at=now() WHERE user_id=$1::uuid', [accountId]);
    await recordDirectoryChange(client, accountId, revision, 'profile_published');
    return { revision };
  });
}

export async function withdrawProfileData(accountId: string): Promise<{ revision: number }> {
  return transaction(async (client) => {
    await client.query('INSERT INTO profiles (user_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING', [accountId]);
    await client.query('INSERT INTO profile_consents (user_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING', [accountId]);
    const result = await client.query('SELECT published_at FROM profiles WHERE user_id=$1::uuid FOR UPDATE', [accountId]);
    await client.query(
      `UPDATE profile_consents SET list_in_directory=false, share_for_sync=false, share_phone=false,
        share_whatsapp=false, share_email=false, share_professional_address=false,
        withdrawn_at=now(), updated_at=now() WHERE user_id=$1::uuid`, [accountId],
    );
    if (!result.rows[0]?.published_at) return { revision: 0 };
    const revision = await nextRevision(client, accountId);
    await client.query('UPDATE profiles SET published_at=NULL WHERE user_id=$1::uuid', [accountId]);
    await recordDirectoryChange(client, accountId, revision, 'profile_withdrawn');
    return { revision };
  });
}
