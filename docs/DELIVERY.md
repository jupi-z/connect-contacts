# Delivery sequence — December 2026 target

Target: testable pilot MVP by 31 December 2026. This is a planned gate, not completed work or a guaranteed release. Product scope remains frozen unless the owner approves a change. No unapproved paid spend.

## Current state (2026-11-30)

The `feat/backend-foundation` branch contains the self-hostable backend foundation: PostgreSQL migration, Fastify routes/services, Keycloak local realm, Docker Compose, OpenAPI 3.1 and operations/security documents. GitHub Actions owns the Node 22 build, disposable PostgreSQL migration/least-privilege smoke checks, API readiness, dependency audit and production-image build; CodeQL analyzes TypeScript, and Dependabot proposes dependency updates. For code commit `1be074980274e115f583869e1ba6c3ad510753f1`, [Backend CI run 8](https://github.com/jupi-z/connect-contacts/actions/runs/46420138982) and [CodeQL run 4](https://github.com/jupi-z/connect-contacts/actions/runs/46420138945) completed successfully. The CI run compiled TypeScript, migrated PostgreSQL 18, checked private-by-default schema and least privilege, started the API and checked readiness, passed `npm audit --audit-level=high`, and built the production API image. CodeQL had flagged that public `/health/ready` performed a database query without request limiting; the route now has a bounded per-process source-address limit, and production guidance requires an internal health path and global reverse-proxy limit across replicas. The first migration attempt exposed a PostgreSQL immutability error in the directory sort index; the normalized sort key is now persisted on profile updates, and the corrected migration passed CI. These checks are automated foundation checks, not full product acceptance, production deployment, backup/restore proof, a live Keycloak sign-in, or Android/iOS sync evidence. No heavy build, database or container command is run locally on this fanless workstation. No production server/domain/SMS gateway exists. The mobile app, admin UI, vCard/QR sharing and native contact synchronization are not scaffolded. The previously created Firebase project has no runtime role in the new architecture and is left untouched in the owner's account.

| Gate | Target | Exit evidence |
|---|---|---|
| B0 — backend foundation | 1 Dec | Compile, run disposable PostgreSQL/Keycloak locally, apply migration, exercise API contracts against synthetic data; resolve security and SQL issues. |
| B1 — backend completion | 7 Dec | Auth/profile/consent/OTP adapter/directory/sync/block/report/moderation/deletion behavior verified; operator registry workflow; backup/restore procedure and privacy threat review. |
| F0 — design handoff | 7 Dec | Inspect the provided Figma design system/screens, map components, tokens, navigation and states to product scope; reconcile gaps before Flutter scaffold. |
| M1 — mobile vertical slice | 13 Dec | Flutter app, PKCE sign-in with local/sovereign Keycloak, profile editing, consent and API integration. |
| M2 — directory and sharing | 20 Dec | Search, detail, QR/vCard, block/report, French empty/loading/error/offline states and accessibility. |
| M3 — native synchronization | 25 Dec | Device-local metadata, staged all-page snapshot, safe managed-contact reconciliation, consent revocation and permission/error behavior on Android and iOS where available. |
| R1 — release review | 31 Dec | Security/privacy/legal and app-store policy gates; signed pilot artifact only if approved; device evidence, operator runbook, known limitations and release notes. |

## Recommended execution order

1. Stabilize and verify the backend foundation before using it for the app. Review SQL projection/consent logic, token validation, rate limits, deletion retry and least-privilege Keycloak admin configuration.
2. Complete the operator-only official contacts flow and migration/backup operations. Keep all data synthetic until legal/operational gates are complete.
3. Inspect Figma and convert the current design into an implementation map: screens, responsive states, components, typography/color tokens, interaction flows and uncovered states. Preserve the design system instead of inventing a parallel UI.
4. Scaffold Flutter and integrate the API contract. Keep auth, network, storage, permissions, sync orchestration and native writes in Dart/platform adapters.
5. Build the vertical slice from sign-in through publication, directory lookup and opt-in sync. Only after Dart baseline works, decide whether Rust meets its adoption gate.
6. Verify Android and iOS device behavior, permissions, contact ownership, revocation, offline restart, account deletion and recovery before any real pilot.

## Required verification when requested/authorized

TypeScript build and static analysis; migration against a fresh disposable PostgreSQL instance; API security/contract tests with synthetic OIDC identities and data; Keycloak PKCE flow; backup restore; Android debug build; iOS simulator build on macOS; device sync tests for permission denial/revocation, duplicates, offline/retry, update/removal and large paged scope. Record commands, environment and outputs accurately. Do not claim checks that were not run.

## Owner and infrastructure gates

Select server/jurisdiction, domain and support/privacy contact; configure TLS/reverse proxy, secrets, monitoring, backup encryption/retention and restoration process; validate local SMS gateway/carrier delivery and cost only if phone verification is enabled. Approve app identifiers/signing, Play/Apple accounts, privacy/legal text, operator agreement and any external identity/mail/SMS provider. These are not inferred from local code. No real SMS, paid provisioning or public deployment occurs without explicit authorization.

Store approval, iOS signing/tooling, DRC SMS delivery and legal decisions are external dependencies. If a gate is blocked, ship only the authorized reduced-scope test build and label each platform unverified. The Rust spike may be deferred; it must not delay MVP or keep dual production engines.
