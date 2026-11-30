# Backend HTTP and data contract

## Runtime and trust boundaries

- One TypeScript/Fastify API, PostgreSQL 18, and self-hosted Keycloak 26. The API uses PostgreSQL through parameterized SQL and the `pg` driver; clients never connect directly to the database.
- The mobile client authenticates through OIDC Authorization Code + PKCE against the Connect Contacts Keycloak realm. The API verifies issuer, signature, expiry, RS256, authorized client (`azp`) and token audience (`aud`) before deriving an internal UUID account ID. Before account deletion, the client must request a fresh authentication with `max_age=300` so the access token's `auth_time` can satisfy the five-minute rule. Moderator access comes from a Keycloak realm role. Client-provided IDs, revisions, verification flags and roles are never trusted.
- Local Compose maps API and Keycloak to loopback only and keeps Postgres on a private Docker network. Its Keycloak `start-dev` mode and HTTP issuer are strictly local development settings. A production deployment needs HTTPS, production Keycloak mode, an explicit public issuer, network policy, secret management and restore-ready backups.
- The SQL migration under `backend/api/migrations` is the schema source. A migration role owns the schema; the API uses a separate DML role. Idempotent migration checksums prevent silently changing an applied migration.
- Profiles and consents default to unpublished/off. A public SQL view is the only directory projection. Field-level sharing, account lifecycle, phone verification, bilateral block checks and sync eligibility filter results server-side.
- Local account/password auth is the baseline. There are no external identity providers in the imported realm. Enabling Google/Apple federation, third-party SMS or hosted mail makes those providers data processors and means the deployment is no longer fully sovereign.

## Main data tables

| Table/view | Purpose |
|---|---|
| `app_users` | Internal UUID, OIDC subject and account lifecycle. Email/name are minimal identity attributes. |
| `profiles`, `profile_consents` | Private user-entered profile, phone verification and purpose/field consent. |
| `directory_profiles` | SQL view with published, active, verified and consent-filtered fields only. |
| `profile_revocations`, `system_state` | Per-profile revision events and global directory generation invalidation. |
| `sync_preferences`, `sync_selection` | Per-installation scope and selected profile IDs; total selection has no product cap. |
| `blocks` | Outgoing blocks; queries check both directions. |
| `reports`, `report_rate_limits`, `moderation_audit` | Rate-limited abuse reports and restricted moderator actions. |
| `official_contacts`, `official_registry_audit` | Operator-managed public directory entries with authorization provenance. |
| `api_rate_limits`, `phone_verification_challenges`, `phone_verification_rate_limits` | Server-owned abuse controls and short-lived, hashed OTP challenges. |

Device contact identifiers and address-book entries never leave the device.

## Authenticated routes

All `/v1` routes require `Authorization: Bearer <OIDC access token>` unless stated otherwise. Bodies reject unknown fields where a business contract exists. Responses use JSON; errors have `{ "error": { "code", "message" } }`. Health routes expose no account data. The machine-readable [OpenAPI 3.1 contract](openapi.yaml) describes the route surface.

| Route | Purpose |
|---|---|
| `GET /health/live`, `GET /health/ready` | Process and database readiness. |
| `GET /v1/me/profile` | Read the caller's private profile and consent. |
| `POST /v1/me/profile` | Save a typed draft; changing the professional phone clears verification. |
| `POST /v1/me/consent` | Record directory, contact-field and sync-provider consent. |
| `POST /v1/me/phone-verification/start` / `confirm` | Send and confirm a short-lived OTP through an explicitly configured local gateway. Not configured by default. |
| `POST /v1/me/profile/publish` / `withdraw` | Publish only an eligible and consented profile or revoke publication. |
| `POST /v1/directory/search`, `GET /v1/directory/{profileUid}` | Bounded, filtered directory search/read with deterministic cursor. |
| `GET /v1/official-contacts` | List active and explicitly authorized entries. |
| `POST /v1/blocks`, `POST /v1/blocks/remove` | Add or remove a bilateral exclusion. |
| `POST /v1/sync/preferences`, `/v1/sync/selection`, `/v1/sync/snapshot` | Manage per-installation consent, unbounded selected set in batches of 100 and generation-bound pages of at most 100. |
| `POST /v1/reports` | Idempotent report creation, capped at five per account per UTC day. |
| `POST /v1/me/delete` | Recent-authentication, explicit account deletion; removes Keycloak identity and personal data, with retry while deletion is pending. Confirmation text: `DELETE MY ACCOUNT`. |
| `GET /v1/moderation/reports`, `/v1/moderation/audit` | Moderator-only review queues and audit records. |
| `POST /v1/moderation/reports/resolve`, `/v1/moderation/profiles/suspension` | Moderator-only audited report decisions and profile suspension/reinstatement. |

## Consent, sync and directory invariants

1. Publication requires all mandatory fields, phone verification matching the current E.164 professional phone and explicit directory opt-in. This proves possession of a number only; it does not verify a profession or employer.
2. Directory projection contains only consented public fields. Email, phone, WhatsApp and address are each independently controlled. `share_for_sync` is separate from recipient device consent.
3. A sync page is bounded to 100 rows. Selected IDs can be managed in batches of 100 without a total count cap. Cursors bind installation, preference revision, scope and global directory revision; any relevant change invalidates an in-flight generation. `complete` is true only on the last page. Clients stage all pages before changing managed address-book contacts.
4. Both-direction block checks exclude a profile from search and sync. Suspended, deleting, unpublished, unverified, non-consenting or withdrawn profiles are unavailable.
5. No endpoint exports a user's full address book. No contact matching endpoint accepts raw phonebook records. No auto-publication or deletion of unmanaged device contacts is allowed.
6. Operational logs must omit bearer tokens, OTPs, phone numbers, emails, profile text, report details and contact data. API error messages are generic for unexpected failures.

## Explicit gaps / contracts not yet integrated

- The Compose stack is a reproducible development foundation, not a production installation. Add a production reverse proxy and TLS, secret management, backup encryption/rotation, alerting and tested restore process before onboarding real people.
- The local Keycloak import provides a PKCE client, local registration and `moderator` role but no SMTP, phone provider or administrator-service privileges. The operator must securely grant the account-administration service client the minimum Keycloak realm-management permissions needed for account deletion and keep its client secret outside source control.
- The SMS route requires a local gateway endpoint and bearer token. No real SMS is sent by default; an operator must define and test the gateway contract, anti-abuse policy, DRC routing and cost controls before connecting real numbers.
- The SMS adapter posts JSON `{ "to": "+...", "message": "..." }` with a bearer token and an 8-second timeout. A successful 2xx response means the gateway accepted the send request; it does not prove carrier delivery.
- Official-contact maintenance is an operator workflow and must verify publication authorization evidence before changing records.
- Flutter app, OIDC integration, device contact permissions/sync, vCard/QR, standalone web deletion page and production acceptance are not implemented in this repository yet.
