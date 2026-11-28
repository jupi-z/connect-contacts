# Technical architecture — proposed baseline

## Stack
Flutter stable (Dart), bounded pure Rust reconciliation core behind a Dart SyncPlanner interface (adoption gate in RUST-CORE.md), shared contact adapter (Flutter plugin if adequate, otherwise minimal Android Kotlin and iOS Swift bridges), Firebase Auth (Google, Sign in with Apple on iOS, and linked phone credential), Firestore, Firebase Storage for optional images, Cloud Functions or a minimal trusted server for privileged operations, minimal Flutter web or static web administration/deletion pages. Local SQLite or equivalent typed store for sync metadata and bounded authorized cache. Choose exact versions after compatibility review. Separate dev/emulator, staging and production; no paid resources until approved. Use application ID / bundle ID com.monarquegrp.connectcontacts provisionally; confirm namespace ownership, store availability, signing and operator authorization. No runtime dependency on Monarque Connect.

## Repository layout (to scaffold)
apps/mobile, apps/admin, backend/functions, firebase/{rules,indexes}, crates/contacts-core (one pure Rust crate), packages/domain (only if genuine reuse), docs, tests. Keep a single simple application architecture with feature modules auth/profile/directory/sync/settings, data repositories, typed domain models, UI state and platform adapter. Avoid premature abstraction; mobile app cannot embed admin credentials.

## Data model (conceptual)
- privateProfiles/{uid}: owner-only account fields, consent and verification state; server controls verified phone.
- directoryProfiles/{uid}: minimal published projection, version, status, public display fields, normalized search fields; exclude phone/email unless separately shared; prefer server-mediated contact retrieval.
- syncPreferences/{uid}: scope, opt-in, exclusions, cap, last successful revision (owner-only).
- blocks/{uid}/entries/{targetUid}, reports/{id}, moderationAudit/{id}: restricted access.
- durable versioned deletion/revocation records (no PII), sufficient to reconcile managed contacts.
- Local mapping profile UID -> platform contact identifier + version + scope; never use phone number as identity. Local data separated by signed-in user.

Server validates authenticated UID, verification, consent and block state before returning contact projections. Rate limits per user/device/IP where appropriate, bounded pagination and App Check where supported (not a replacement for auth). Deny all direct public collection listing for sensitive data. Rules tests for cross-user read/write, privilege escalation and revoked access. Use server timestamps and schema versions; avoid full-text infrastructure in MVP: normalized prefix search plus indexed filters.

## Contact sync protocol
Use a shared Dart ContactStore interface (capability, insert/update/delete managed record, permissions), with a compatible audited Flutter plugin if it supports all acceptance criteria. Otherwise implement minimal Kotlin and Swift bridges. Android: dedicated raw-contact ownership where supported. iOS: Contacts/CNContactStore, explicit authorization and limited-access handling; persist identifiers of app-created records, verify ownership/mapping before mutation, never delete an ambiguous or user-created record. If ownership cannot be established, fail closed and offer explicit user-directed export. Validate on representative real devices early. Fetch authorized snapshot/deltas with stable cursors; stage changes; reconcile only after successful complete page set, never treat errors as deletes. Idempotent batch upsert with version checks; remove only managed raw contacts no longer authorized or selected; exclude self. Bound retries/backoff, honor exclusions and scope. Use foreground and manual refresh on both platforms; OS-scheduled best-effort background work only where permitted (iOS scheduling is system-controlled). No promise of instantaneous or continuous sync. On logout offer remove managed contacts and clear account-specific cache; avoid leaking across users. Do not read or upload unrelated device contacts. Explicit system contact creation/vCard fallback if required by OS/policy, with automatic sync disabled if not allowed. Record fallback as reduced scope, not completion.

## Rust boundary
Dart fetches and validates authorized snapshots, manages account/scope/cap and local mappings, invokes the planner once per complete batch and revalidates plan preconditions before applying writes through ContactStore. Rust receives bounded typed opaque UID/version/fingerprint metadata and computes a deterministic plan, not phonebooks or secrets. No Firebase SDK, OS APIs, network, database, crypto, async runtime or direct mutations in Rust. Use generated flutter_rust_bridge bindings only after pinned compatibility spike; isolate glue from pure core. Dart owns execution journal, retry, concurrency and permission/consent rechecks. See [contract](RUST-CORE.md) and [ADR](adr/0001-rust-core.md).

## Release architecture
Emulator tests first; synthetic fixtures. CI runs dart format --output=none --set-exit-if-changed, flutter analyze, flutter test, backend/rules tests, Android debug build and iOS simulator build on macOS once scaffolded and tooling is available. Add Rust format, Clippy, tests, locked dependency and generated bridge checks if adopted; measure release-mode end-to-end costs. Pin toolchain and actions, least privileges; no production deploy from PR. Document app signing/key custody, staging, backup/restore and rollback. Provide reproducible setup and corresponding source for deployed covered versions, including a visible source link.

## Primary references
- https://firebase.google.com/docs/auth/flutter/federated-auth
- https://firebase.google.com/docs/auth/flutter/phone-auth
- https://firebase.google.com/docs/firestore/security/get-started
- https://firebase.google.com/docs/emulator-suite
- https://developer.android.com/identity/providers/contacts-provider
- https://developer.android.com/reference/android/provider/ContactsContract.RawContacts
- https://support.google.com/googleplay/android-developer/answer/16558241
- https://support.google.com/googleplay/android-developer/answer/16935362

## iOS references and release constraints
- https://docs.flutter.dev/platform-integration/platform-channels
- https://docs.flutter.dev/platform-integration/ios/setup
- https://docs.flutter.dev/deployment/ios
- https://developer.apple.com/documentation/contacts/accessing-the-contact-store
- https://developer.apple.com/documentation/backgroundtasks/choosing-background-strategies-for-your-app
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/programs/

A macOS/Xcode environment is needed for iOS build and testing. Apple Developer Program membership is normally USD 99/year (regional pricing/tax may vary); no enrollment or spend without approval. Review AGPL and App Store distribution terms; the rights holder may grant an appropriate separate commercial distribution license where all rights are held. This does not change the public source grant. Do not publish until store and licensing requirements are satisfied.

## Official registry and consent amendment
[OFFICIAL-CONTACTS.md](OFFICIAL-CONTACTS.md) defines officialContacts, authorized admin script, public projection, per-device purpose-specific consent and local ownership mapping. No new service or Rust module. Do not enumerate unrelated contacts; use exact proven-managed records only. System-directed official saves by default; optional managed official mode feature-gated, with shared 500 limit.
