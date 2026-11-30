# Architecture baseline

## Decision

Use a self-hostable, portable stack: Flutter/Dart Android+iOS client; Fastify TypeScript API; PostgreSQL as the durable system of record; Keycloak as the self-hosted OIDC identity provider. Do not couple runtime or data to Firebase, Supabase or a proprietary serverless platform. PostgreSQL schemas/migrations and HTTP contracts remain portable to a different host. Hosting can change without rewriting domain rules.

“100% sovereign” means the operator can host and administer API, database, identity, logs and backups on selected infrastructure. It is not a claim that all hardware, DNS, power, transit, mobile network delivery or software supply chain is locally owned. No production server, domain or SMS gateway is selected yet.

## Components and trust boundaries

- Mobile app authenticates with OIDC Authorization Code + PKCE. It calls the API over HTTPS and never has database or Keycloak admin credentials.
- Fastify API verifies OIDC access tokens, applies typed validation, rate limits and server-side authorization, then uses parameterized SQL through a dedicated PostgreSQL DML role.
- Keycloak issues tokens and holds account credentials/realm roles. The app's public OIDC client has PKCE. The confidential API service account for account removal is unconfigured in local source and receives only operator-assigned minimum privileges.
- PostgreSQL holds private profile, explicit consent, public projection view, sync preferences/selections, blocks, reports, moderation audit, official contacts and server rate-limit state. A separate migration role applies DDL.
- The public directory is a SQL view; no mobile client connects directly to the database. Consent and account state are checked in the view and queries also exclude both-direction blocks.
- Local Docker Compose is development-only. Production needs TLS-terminating proxy, stable HTTPS OIDC issuer, firewall/network isolation, external secret delivery, monitored encrypted backups and practiced recovery.
- No social providers are configured. An external IdP, SMS provider or mail provider is an explicit exception to full sovereignty.

## Repository layout

```text
backend/api/src/             HTTP server, auth and business services
backend/api/migrations/      numbered PostgreSQL schema migrations
infra/postgres/init/         local role/database initialization
infra/keycloak/              local realm import without users/secrets
scripts/db/                  migration and status commands
apps/mobile/                 planned Flutter client (not scaffolded)
crates/contacts-core/        planned bounded Rust planner (not scaffolded)
docs/                        requirements, API, operations and release gates
```

## Data and sync design

Profiles are private and unpublished by default. Directory projection requires complete profile data, phone possession verification matching the saved number, and explicit listing consent. Contact field sharing and provider opt-in remain separate consents. Revisions, a global directory generation and non-PII revocation reason support sync invalidation. Each HTTP response and selection update is limited to 100 items, while total selected contacts and total sync are not capped by product policy.

Dart fetches every page, stages the result locally and requires a complete, unchanged generation before mutating app-managed contacts. Only app-managed contact identifiers are changed; never read or upload unrelated address-book entries and never delete unmanaged contacts. The backend has no phonebook import/matching endpoint. Permission denial, token expiry, incomplete pages, changed generation or consent withdrawal fail closed.

## Authentication, consent and external services

Keycloak local username/password is the initial identity path. OIDC access tokens use short lifetime and RS256. API account IDs are internal UUIDs mapped to stable OIDC subjects. Moderator membership is a Keycloak realm role assigned by a trusted operator. Optional Google/Apple federation may be reviewed later as a deliberate external dependency; it is not part of this sovereign baseline.

Phone verification is a local API challenge with an HMAC-protected OTP and short expiry. No OTP appears in logs or database in plaintext. SMS is unavailable until an operator configures a controlled local gateway and secret. The network carrier may remain outside the operator's control. Email-based recovery likewise needs SMTP, absent by default.

## Rust adoption gate

Keep UI, OIDC, PostgreSQL, HTTP, contact permissions, OS writes and sync orchestration in Flutter/Dart. The only candidate Rust component is a pure deterministic planner behind one Dart interface. It accepts bounded opaque IDs/revisions, never names, phone numbers, secrets or raw contacts. Follow [RUST-CORE.md](RUST-CORE.md) and [ADR 0001](adr/0001-rust-core.md); do not scaffold it until the Flutter client and baseline planner exist and measured gates justify it.

## Deliberate non-goals

No microservices, hosted database, hosted auth, cloud functions, object storage, image uploads, full-text search service, address-book upload, automatic publication, total contact quota, cross-product runtime dependency or speculative analytics in the MVP.
