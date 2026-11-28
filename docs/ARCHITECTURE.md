# Technical architecture — proposed baseline

## Stack
Flutter stable (Dart), Android native Kotlin bridge, Firebase Auth (Google and linked phone credential), Firestore, Firebase Storage for optional images, Cloud Functions or a minimal trusted server for privileged operations, minimal Flutter web or static web administration/deletion pages. Local SQLite or equivalent typed store for sync metadata and bounded authorized cache. Choose exact versions after compatibility review. Separate dev/emulator, staging and production; no paid resources until approved. Use application ID com.monarquegrp.connectcontacts provisionally; confirm namespace ownership and Play availability before signing. No runtime dependency on Monarque Connect.

## Repository layout (to scaffold)
apps/mobile, apps/admin, backend/functions, firebase/{rules,indexes}, packages/domain (only if genuine reuse), docs, tests. Keep a single simple application architecture with feature modules auth/profile/directory/sync/settings, data repositories, typed domain models, UI state and native bridge. Avoid premature abstraction; mobile app cannot embed admin credentials.

## Data model (conceptual)
- privateProfiles/{uid}: owner-only account fields, consent and verification state; server controls verified phone.
- directoryProfiles/{uid}: minimal published projection, version, status, public display fields, normalized search fields; exclude phone/email unless separately shared; prefer server-mediated contact retrieval.
- syncPreferences/{uid}: scope, opt-in, exclusions, cap, last successful revision (owner-only).
- blocks/{uid}/entries/{targetUid}, reports/{id}, moderationAudit/{id}: restricted access.
- durable versioned deletion/revocation records (no PII), sufficient to reconcile managed contacts.
- Local mapping profile UID -> Android raw contact ID + version + scope; never use phone number as identity. Local data separated by signed-in user.

Server validates authenticated UID, verification, consent and block state before returning contact projections. Rate limits per user/device/IP where appropriate, bounded pagination and App Check where supported (not a replacement for auth). Deny all direct public collection listing for sensitive data. Rules tests for cross-user read/write, privilege escalation and revoked access. Use server timestamps and schema versions; avoid full-text infrastructure in MVP: normalized prefix search plus indexed filters.

## Contact sync protocol
Use dedicated Android account/raw-contact ownership and platform APIs where supported; implement Kotlin bridge with explicit runtime permission and policy checks. Validate on representative real devices early. Fetch authorized snapshot/deltas with stable cursors; stage changes; reconcile only after successful complete page set, never treat errors as deletes. Idempotent batch upsert with version checks; remove only managed raw contacts no longer authorized or selected; exclude self. Bound retries/backoff, honor exclusions and scope. Use OS-scheduled best-effort background work and foreground refresh; no promise of instantaneous sync. On logout offer remove managed contacts and clear account-specific cache; avoid leaking across users. Do not read or upload unrelated device contacts. Explicit system contact creation/vCard fallback if required by OS/policy, with automatic sync disabled if not allowed. Record fallback as reduced scope, not completion.

## Release architecture
Emulator tests first; synthetic fixtures. CI runs dart format --output=none --set-exit-if-changed, flutter analyze, flutter test, backend/rules tests, Android debug build once scaffolded. Pin toolchain and actions, least privileges; no production deploy from PR. Document app signing/key custody, staging, backup/restore and rollback. Provide reproducible setup and corresponding source for deployed covered versions, including a visible source link.

## Primary references
- https://firebase.google.com/docs/auth/flutter/federated-auth
- https://firebase.google.com/docs/auth/flutter/phone-auth
- https://firebase.google.com/docs/firestore/security/get-started
- https://firebase.google.com/docs/emulator-suite
- https://developer.android.com/identity/providers/contacts-provider
- https://developer.android.com/reference/android/provider/ContactsContract.RawContacts
- https://support.google.com/googleplay/android-developer/answer/16558241
- https://support.google.com/googleplay/android-developer/answer/16935362
