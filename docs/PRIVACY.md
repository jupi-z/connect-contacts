# Privacy, security and abuse prevention — release requirements

This is a design checklist, not a final legal privacy notice. Confirm applicable DRC digital/data protection law, cross-border hosting/processor terms, controller and processor responsibilities, retention and lawful basis with qualified counsel before real-user launch. Intended operator: Monarque Group S.A.S.; software rights holder: Ameno Kizele. Roles must be documented rather than inferred.

## Consent and data minimization
- Explicit opt-in to listing, separate contact sharing and receiving/syncing; record version, scope, timestamp and withdrawal. Preview exactly what others can see. Default private; no bulk extraction or user address book uploads.
- Verify phone possession via linked credential; never expose verification provider details or OTP. Explain Firebase phone processing and obtain appropriate consent before sending. Confirm DRC SMS availability, real delivery, abuse controls and billing before enabling production.
- Avoid sensitive attributes and unnecessary tracking. Never log phone, email, OTP, profile text, or address book data. Use synthetic data in all public artifacts.
- Clearly explain recipients can save, copy and retain details outside the app; revoke server access and reconcile managed contacts, but cannot recall independent copies. Prevent abusive requests using bounded pages, rate limits, quotas, anomaly signals and block/report; no claim scraping is impossible.

## Technical controls
Deny-by-default rules; server-side auth/authorization and validation, custom claims set by trusted admin process only, restricted storage uploads with size/type limits, sanitized links and text, secure transport, restricted service accounts and private secret storage. App Check where feasible. Negative tests for revoked/blocked/suspended users, unauthorized reads, privilege escalation, malicious uploads, enumeration and data deletion. Treat cached PII as sensitive; clear on logout/deletion, expire offline caches, never sync unauthorized stale entries.

## Rust / FFI boundary
Planner receives only bounded account-scoped opaque UID/version/fingerprint metadata for authorized desired records and demonstrably managed mappings. No names, raw phone numbers, tokens, full address book, logging or persistence in Rust. Opaque identifiers remain potentially personal data; do not log them. Dart validates generation, consent, permissions, ownership and record preconditions before applying any output. On error, partial snapshot or stale authorization: no destructive writes. Generated native glue and transitive dependencies remain security review targets; memory safety is not authorization. See RUST-CORE.md.

## Deletion and transparency
Implement in-app deletion and accessible web request mechanism, with identity verification and idempotent server-side cascade: unpublish, revoke access, delete photos, private data and auth identity, remove local cache and reconcile tombstones. Document backup expiration and any legally required retention with purpose and duration; do not promise instantaneous removal from offline devices. Provide privacy policy, Google Play Data safety declaration and consent disclosures before launch. Establish verified support/privacy contact privately before publication.

## Platform approval
Request the minimum permissions and only after contextual user choice. Validate current Android and Google Play contacts restrictions for target SDK, including restricted MANAGE_CONTACTS where applicable. Justify sync as core functionality and submit necessary declaration; approval not guaranteed. If denied, preserve directory and explicit user-directed exports, label auto-sync blocked and obtain owner decision before release. Do not bypass platform policy.

For iOS, verify App Store Review Guidelines 4.8 (equivalent privacy-preserving login; prefer Sign in with Apple) and 5.1.2 (no address-book harvesting or distribution); only self-submitted, consenting directory data may reach the server. Handle denied/limited Contacts authorization, request purpose string, and test safe managed-contact mutation. Review app privacy labels, account deletion, and background task constraints. Store acceptance and license/distribution compatibility must be checked before shipping. No iOS release if its safety or policy gate is blocked.

References:
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://support.google.com/googleplay/android-developer/answer/16558241
- https://firebase.google.com/docs/auth/flutter/phone-auth

## Official registry and first-session permissions
[OFFICIAL-CONTACTS.md](OFFICIAL-CONTACTS.md) is binding. No compulsory marketing contacts, bundling consent, broad permission for promotion, phonebook ingestion, or app lockout. Explicit purpose-specific disclosures; user-directed system save alternative, withdrawal, manual deletion exclusion, no SDK collection. Verify store requirements and legal notice before release.
