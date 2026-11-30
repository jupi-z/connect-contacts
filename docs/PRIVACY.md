# Privacy, security and abuse prevention

This document defines engineering requirements; it is not the final privacy notice or a legal conclusion. Before onboarding real people, qualified counsel must review DRC requirements, the operator/data-controller roles, cross-border hosting and carrier routing, lawful basis, retention, processor terms and user-facing disclosures. Intended operator: Monarque Group S.A.S.; software rights holder: Ameno Kizele. Their roles must be documented separately.

## Sovereignty and data minimization

- The default backend can be operated on infrastructure selected by the owner: API, PostgreSQL, Keycloak, application logs and backups. Cloud vendor selection alone does not establish sovereignty; the server location, administrators, network, backups, domain, DNS and provider contracts matter.
- Keycloak local credentials are the default. Social identity federation, hosted email and hosted SMS are not enabled. Each external provider would receive some user or network data and must be an explicit, reviewed exception.
- Profiles default to private. Directory listing, each contact field, and recipient-side device sync are distinct opt-ins. Store consent version, scope, timestamp and withdrawal; let users preview public fields.
- Phone verification proves control of a number only. OTP is short-lived, HMAC-protected, rate-limited by account and phone, and removed after its retention window. The local SMS gateway is disabled by default. Confirm DRC delivery, routing, gateway security and costs before enabling it.
- No upload or server-side read of the personal address book. Never log names, phone numbers, email, OTP, profile text, report details, bearer tokens or device contact data. Public fixtures use synthetic people only.
- Recipients can independently save or copy details. Withdrawal revokes server visibility and the next successful, complete device sync can reconcile app-managed contacts; it cannot recall independent copies or erase offline devices immediately.

## Server controls

- Validate OIDC issuer, signature, expiry, permitted algorithm and authorized client. Derive account IDs server-side. Moderator role is assigned only by a trusted Keycloak operator.
- Keep application database and migration roles separate. API writes use parameterized SQL. Keep official registry mutation on a privileged operator workflow; the API role cannot edit registry rows.
- Apply per-operation rate limits, daily abuse-report quota, bounded request/page sizes, idempotency for reports, input allowlists and both-direction block checks. No client-side database access, full address-book import, bulk export or unrestricted endpoint.
- Restrict Keycloak's account-administration service account to the minimum user-removal privilege. Store its secret only in server-side secret management. Production requires HTTPS, restricted network access, timely patching, encrypted backups and tested restore.
- Keep error responses generic. Do not include tokens, OTPs, phone/email, report text, address-book data or SQL details in logs. Review dependency licenses and security advisories before releases.

## Phone, email and account deletion

The local SMS adapter sends only after explicit user action. No SMS is sent unless the operator configures a local gateway and secrets. The request body contract is `{ to, message }` with an 8-second timeout and bearer token; the gateway must return a successful HTTP status. Document and secure any carrier/telecom hand-off. Password recovery is not available through email until an SMTP service and verified recovery flow are configured.

Account deletion requires recent authentication and typed confirmation. The backend first removes the profile from directory/sync, then deletes the Keycloak identity and application data; interrupted deletion can be retried. A one-way hash of the OIDC subject is retained to prevent a still-valid token from recreating a deleted account. Define and disclose encrypted-backup expiry before production; a restore can reintroduce deleted data until that backup ages out, so maintain an auditable deletion/restore process.

The mobile app must clear its cache/mappings at logout or deletion, respect device ownership, and never edit or delete unmanaged contacts. An accessible web deletion path remains unimplemented and is required before store release if the platform's account-deletion policy requires it.

## Contact synchronization and native permissions

Request the minimum Android/iOS Contacts permission only after contextual explanation and explicit choice. Fetch a complete, generation-stable API snapshot before planning changes. Change only records provably created and managed by the app. On permission denial, limited access, stale generation, offline failure or ownership ambiguity, fail closed and preserve user data. Never force re-add a manually deleted contact.

Validate current Play and App Store rules for target SDK, API usage, disclosures and permission declarations before submission. Keep a user-directed system-save/vCard fallback if broad permissions are not allowed. Store approval is not guaranteed; do not bypass policies. Official contact entry and collective sync rules are in [OFFICIAL-CONTACTS.md](OFFICIAL-CONTACTS.md).

## Rust / native boundary

If adopted, the planner receives only bounded opaque profile IDs, versions and proven-managed mappings. It never receives names, phone numbers, tokens, a full address book, network access or persistence. Dart rechecks generation, consent, account, ownership and permissions before applying an output. See [RUST-CORE.md](RUST-CORE.md).

## Required release evidence

- Privacy notice, support contact, retention table, Keycloak/account-deletion behavior and operator responsibilities reviewed before real accounts.
- Synthetic security checks for invalid tokens, unpublished/withdrawn/suspended/deleted profiles, field consent, blocks, unauthorized moderation, OTP expiry/replay/attempt limits, idempotent reports and account deletion retry.
- Demonstrate no unrelated contact reads/uploads/writes and no destructive operation after incomplete or stale sync on real Android/iOS devices.
- Encrypt backups, isolate restore drills, record backup age and recovery objectives, and show how restored data is rechecked for deletion requests.
- Review current Play/App Store policy, privacy labels/Data Safety and accessibility text. No store submission, paid provisioning or real SMS without owner authorization.
