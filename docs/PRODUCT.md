# MVP product specification — v0.1

## Purpose
A living professional phonebook: users publish their own professional profile and discover and synchronize consenting peers. Launch market DRC; pilot Lubumbashi. Android and iOS from the same Flutter codebase; French default. Android is the minimum pilot release gate; iOS is a parallel target conditional on platform feasibility, tooling, signing and approved costs. Target 31 December 2026 for a usable pilot, not guaranteed Play approval or adoption.

## Primary experience
1. Sign in through the operator's OIDC identity service (local Keycloak credentials in the sovereign baseline), consent disclosure and profile creation. No social identity provider is configured by default.
2. Complete and preview public profile; verify phone with SMS credential linked to the existing account. Explicit opt-in for directory listing and separately for number sharing/synchronization. Default private.
3. Directory search by name, profession, company, sector, province/city. Paginated and bounded. Profile details and call/WhatsApp/email intents only where shared.
4. Sync: off by default; select individual, city, sectors or all opted-in professionals. Show count, scope, estimated device impact and confirm. There is no product cap on the number of contacts. Fetch snapshots in pages of at most 100; never truncate silently, and reconcile only after every page has been fetched successfully. User can pause, remove managed contacts, exclude a person, or manually refresh. No user contact uploads.
5. Share a QR linking to a profile (access rules still apply); export authorized vCard explicitly. No personal data embedded in QR. Offline vCard import fallback.
6. Privacy and account: view/edit visibility, withdraw, block/report, sign out, delete account and data via app and a web request path. On withdrawal, remove directory entry promptly and managed copies at next successful reconciliation; explain offline/manual copies cannot be recalled.
7. Minimal web administration: authorized staff only; report queue, suspend profile, reinstate, audit actions. No bulk PII export.

## Profile fields
Required to publish: given name, family name, profession/function, sector, country, province and city, professional phone verified. Optional: postnom, display name, company, company role, professional email, WhatsApp, short bio, services/skills, professional address, website, LinkedIn and other validated links, profile photo/company logo. No home address, ID documents, date of birth, or unnecessary sensitive information. Visibility per optional contact field; verified means phone possession only, not professional credential verification.

## Acceptance matrix
| ID | Acceptance |
|---|---|
| M1 | OIDC login against the operator's issuer creates a stable account mapping; explicit authenticated account linking avoids duplicates; do not merge accounts solely by email. Social federation is an optional later exception to full sovereignty. |
| M2 | Required fields validated; user can preview/edit; no unconsented listing. |
| M3 | SMS verification linked to UID; phone changes invalidate verification; no fake verified state; errors recoverable. |
| M4 | Search returns only authorized active projections, bounded and paginated; blocked/suspended/deleted profiles excluded. |
| M5 | On real Android and iOS devices, consented sync inserts, updates and removes only demonstrably app-managed contacts; rerun is idempotent; duplicates, paginated large scopes, limited access and permission denial handled. Platform-specific acceptance is required before declaring that platform supported. Planner implementation is independent of this criterion; Rust must meet docs/RUST-CORE.md or be deferred. |
| M6 | QR resolves permitted profile; vCard contains only visible fields; no unauthorized access from link. |
| M7 | Withdrawal/deletion hides profile; managed copies reconcile on online refresh; account and stored data deleted with documented retention; web deletion route functional. |
| M8 | Admin role enforced server-side; report/suspend/reinstate audited; ordinary users cannot gain admin rights. |
| M9 | Network loss, offline cache, retry, error and empty states tested; no destructive sync on transient failure. |
| M10 | French UI, accessible labels, scalable text, confirmation for destructive actions; source/license link and privacy disclosure accessible. |

## Implementation constraint
Rust adds no user-facing feature and is limited to the deterministic contact planner. Do not reduce consent, safety or reliability to retain Rust. Android minimum pilot gate and the 31 December target remain unchanged.

## Pilot hypotheses (not forecasts)
30-day test: 500 enrolled professionals, 80% complete profiles, 30% report at least one new professional contact. Measure only with consent and minimal aggregate data. No new product features to chase targets. Paid spend requires approval.

## Explicit exclusions
Messaging, social feeds, recruitment, marketplace, offers/tenders, payments, premium subscriptions, company directories, cross-product integrations, national-scale rollout. See ROADMAP.md for noncommitted future ideas.

## Approved MVP amendment — official contacts and permission setup
See [OFFICIAL-CONTACTS.md](OFFICIAL-CONTACTS.md) for binding rules OC1–OC12. First-session optional setup, official registry pinned in directory, individually user-directed saving, normal sync independent; automatic official group sync disabled unless explicit separate consent and store/platform/legal gate. App remains usable after refusal; no new routes or commercial features. Managed contacts are not capped by product policy; requests remain paginated and clients must wait for a complete snapshot before reconciliation. This supersedes any earlier inconsistent first-use permission timing. Acceptance M5 remains unchanged for ordinary sync.
