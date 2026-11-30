CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE system_state (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  directory_revision bigint NOT NULL DEFAULT 0 CHECK (directory_revision >= 0)
);
INSERT INTO system_state (singleton) VALUES (true) ON CONFLICT DO NOTHING;

CREATE TABLE app_users (
  id uuid PRIMARY KEY,
  oidc_subject text NOT NULL UNIQUE,
  email text,
  display_name text,
  lifecycle text NOT NULL DEFAULT 'active' CHECK (lifecycle IN ('active', 'deleting', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE oidc_subject_tombstones (
  subject_hash bytea PRIMARY KEY,
  deleted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE profiles (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  given_name text,
  family_name text,
  postnom text,
  display_name text,
  profession text,
  profession_key text NOT NULL DEFAULT '',
  sector_code text,
  company text,
  company_role text,
  bio text,
  skills text[] NOT NULL DEFAULT '{}',
  country_code text,
  province_code text,
  city_code text,
  professional_phone text,
  whatsapp text,
  professional_email text,
  professional_address text,
  website text,
  linkedin text,
  other_links text[] NOT NULL DEFAULT '{}',
  search_text text NOT NULL DEFAULT '',
  verified_phone_e164 text,
  phone_verified_at timestamptz,
  published_at timestamptz,
  public_revision integer NOT NULL DEFAULT 0 CHECK (public_revision >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (professional_phone IS NULL OR (left(professional_phone, 1) = '+' AND professional_phone ~ '^[+][1-9][0-9]{7,14}$')),
  CHECK (whatsapp IS NULL OR (left(whatsapp, 1) = '+' AND whatsapp ~ '^[+][1-9][0-9]{7,14}$')),
  CHECK (verified_phone_e164 IS NULL OR (left(verified_phone_e164, 1) = '+' AND verified_phone_e164 ~ '^[+][1-9][0-9]{7,14}$'))
);

CREATE TABLE profile_consents (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  list_in_directory boolean NOT NULL DEFAULT false,
  share_for_sync boolean NOT NULL DEFAULT false,
  share_phone boolean NOT NULL DEFAULT false,
  share_whatsapp boolean NOT NULL DEFAULT false,
  share_email boolean NOT NULL DEFAULT false,
  share_professional_address boolean NOT NULL DEFAULT false,
  notice_version text,
  consented_at timestamptz,
  withdrawn_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE VIEW directory_profiles AS
SELECT
  p.user_id,
  p.public_revision AS revision,
  COALESCE(NULLIF(p.display_name, ''), concat_ws(' ', p.given_name, p.family_name)) AS display_name,
  lower(COALESCE(NULLIF(p.display_name, ''), concat_ws(' ', p.given_name, p.family_name))) AS display_name_lower,
  p.profession,
  p.profession_key,
  p.sector_code,
  p.country_code,
  p.province_code,
  p.city_code,
  p.company,
  p.company_role,
  p.bio,
  p.skills,
  p.website,
  p.linkedin,
  p.other_links,
  CASE WHEN c.share_phone THEN p.professional_phone END AS professional_phone,
  CASE WHEN c.share_whatsapp THEN p.whatsapp END AS whatsapp,
  CASE WHEN c.share_email THEN p.professional_email END AS professional_email,
  CASE WHEN c.share_professional_address THEN p.professional_address END AS professional_address,
  p.phone_verified_at IS NOT NULL AND p.verified_phone_e164 = p.professional_phone AS verified,
  c.share_for_sync AND c.share_phone AS sync_eligible,
  p.search_text,
  p.published_at
FROM profiles p
JOIN app_users u ON u.id = p.user_id
JOIN profile_consents c ON c.user_id = p.user_id
WHERE p.published_at IS NOT NULL
  AND p.phone_verified_at IS NOT NULL
  AND p.verified_phone_e164 = p.professional_phone
  AND c.list_in_directory
  AND u.lifecycle = 'active';

CREATE INDEX profiles_search_trgm_idx ON profiles USING gin (search_text gin_trgm_ops);
CREATE INDEX profiles_profession_key_idx ON profiles (profession_key, user_id) WHERE published_at IS NOT NULL;
CREATE INDEX directory_profiles_location_idx ON profiles (sector_code, province_code, city_code, user_id)
  WHERE published_at IS NOT NULL;
CREATE INDEX directory_profiles_name_idx ON profiles (lower(COALESCE(NULLIF(display_name, ''), concat_ws(' ', given_name, family_name))), user_id)
  WHERE published_at IS NOT NULL;

CREATE TABLE profile_revocations (
  event_id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, revision)
);

CREATE TABLE sync_preferences (
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  installation_id text NOT NULL CHECK (installation_id ~ '^[A-Za-z0-9_-]{16,64}$'),
  enabled boolean NOT NULL DEFAULT false,
  scope jsonb,
  notice_version text,
  consented_at timestamptz,
  withdrawn_at timestamptz,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, installation_id)
);

CREATE TABLE sync_selection (
  user_id uuid NOT NULL,
  installation_id text NOT NULL,
  profile_user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  selected_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, installation_id, profile_user_id),
  FOREIGN KEY (user_id, installation_id)
    REFERENCES sync_preferences(user_id, installation_id) ON DELETE CASCADE
);
CREATE INDEX sync_selection_page_idx ON sync_selection (user_id, installation_id, profile_user_id);

CREATE TABLE blocks (
  blocker_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
CREATE INDEX blocks_reverse_idx ON blocks (blocked_id, blocker_id);

CREATE TABLE reports (
  report_id char(64) PRIMARY KEY,
  idempotency_key uuid NOT NULL,
  reporter_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  target_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  reason text NOT NULL CHECK (reason IN ('spam', 'fake_profile', 'impersonation', 'harassment', 'other')),
  details text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'dismissed')),
  decision_code text,
  resolved_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  UNIQUE (reporter_id, idempotency_key)
);
CREATE INDEX reports_status_created_idx ON reports (status, created_at DESC);

CREATE TABLE moderation_audit (
  event_id uuid PRIMARY KEY,
  moderator_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  report_id char(64),
  reason_code text,
  decision_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX moderation_audit_created_idx ON moderation_audit (created_at DESC);

CREATE TABLE official_contacts (
  stable_id text PRIMARY KEY CHECK (stable_id ~ '^[a-z0-9][a-z0-9._-]{0,79}$'),
  label text NOT NULL,
  affiliation text NOT NULL,
  display_name text,
  professional_phone text CHECK (professional_phone IS NULL OR (left(professional_phone, 1) = '+' AND professional_phone ~ '^[+][1-9][0-9]{7,14}$')),
  professional_email text,
  website text,
  linkedin text,
  sort_order integer NOT NULL CHECK (sort_order BETWEEN 0 AND 10000),
  active boolean NOT NULL,
  publish_authorized boolean NOT NULL,
  source_authorization_ref text NOT NULL,
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  withdrawn_at timestamptz
);
CREATE INDEX official_contacts_public_idx ON official_contacts (sort_order, stable_id)
  WHERE active AND publish_authorized;

CREATE TABLE official_registry_audit (
  event_id uuid PRIMARY KEY,
  stable_id text NOT NULL,
  action text NOT NULL,
  revision integer NOT NULL,
  changed_fields text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE api_rate_limits (
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  operation text NOT NULL,
  window_start bigint NOT NULL,
  request_count integer NOT NULL CHECK (request_count > 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, operation)
);

CREATE TABLE report_rate_limits (
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  utc_day date NOT NULL,
  report_count integer NOT NULL CHECK (report_count BETWEEN 1 AND 5),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, utc_day)
);

CREATE TABLE phone_verification_challenges (
  challenge_id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  phone_e164 text NOT NULL CHECK (left(phone_e164, 1) = '+' AND phone_e164 ~ '^[+][1-9][0-9]{7,14}$'),
  code_hmac bytea NOT NULL,
  expires_at timestamptz NOT NULL,
  failed_attempts smallint NOT NULL DEFAULT 0 CHECK (failed_attempts BETWEEN 0 AND 5),
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE phone_verification_rate_limits (
  phone_hash bytea PRIMARY KEY,
  window_start bigint NOT NULL,
  request_count smallint NOT NULL CHECK (request_count BETWEEN 1 AND 3),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX phone_challenges_active_idx ON phone_verification_challenges (user_id, expires_at DESC)
  WHERE consumed_at IS NULL;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  checksum text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);

