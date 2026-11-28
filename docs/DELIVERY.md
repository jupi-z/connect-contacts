# Delivery plan — December 2026

Target: testable pilot MVP by 31 December 2026. Dates are planned gates, not completed work or guaranteed store availability. Freeze scope; defer roadmap. No unapproved paid spend.

| Gate | Target | Work and exit criteria |
|---|---|---|
| G0 | 1 Dec | Scaffold, pinned tools, emulator, CI, verify contact sync feasibility on Android and iOS, SMS and both stores' restrictions; time-box Rust/bridge feasibility spike and document blockers. |
| G1 | 7 Dec | Google login, Apple login for iOS, profile CRUD, consent/visibility, linked phone verification (emulator/test numbers); rules tests. |
| G2 | 13 Dec | Directory, indexes, paging, block/report, QR/vCard; abuse controls and integration tests. |
| G3 | 20 Dec | Native sync and caps, gated Rust planner or single Dart fallback, reconciliation, revocation, permission/offline/duplicate tests on real Android and iOS devices where available. |
| G4 | 25 Dec | Minimal admin, deletion in app/web, privacy disclosures, French UX/accessibility, security review. |
| G5 | 31 Dec | Regression, signed pilot build only if approved, install/run docs, release notes, source links, known limitations, pilot plan. |

## Codex execution order
1. Read AGENTS.md and all docs; inspect existing files and verify stable toolchain. Start a branch and draft implementation PR, record SDK/version choices and ADRs.
2. Complete Rust adoption spike by G0: pure crate, typed batched bridge, fixture parity, Android build and iOS build when available; document measured overhead and decision. If blocked, choose Dart for MVP without parallel production implementations.
3. Build reproducible emulator-backed vertical slice: sign-in test flow -> profile -> directory -> device sync. No live secrets.
4. Implement scope and acceptance matrix in product doc. Keep tests and docs in same PR as behavior. Separate risky changes.
5. Add minimal admin and deletion, security gates, release checklist and pilot runbook. Keep production disabled until owner approves credentials, costs and legal/store prerequisites.

## Required verification
Formatting, static analysis, unit/widget tests, Rust format/Clippy/tests and reproducible bridge generation if adopted, synthetic benchmarks (Dart vs Rust including bridge), Firestore/Storage rules and backend integration tests, Android debug build, iOS simulator build on macOS, real-device sync test per platform (permission denial/revocation, updates/deletes, duplicates, logout and offline), security review and dependency/license scan. Record command/output and device/OS in PR; mark not run honestly. Use synthetic contacts. No false status badges.

## Owner-only prerequisites
Firebase project/configuration and billing decision; OAuth SHA fingerprints; SMS supported region and cost controls; production domain and support/privacy contact; Play Console and Apple Developer accounts, package/bundle identifiers and signing keys; final CLA and operator agreement; privacy/legal review. Credentials exchanged privately, never committed. Google Play/App Store approval, access to macOS/Xcode and iOS test devices, Apple membership costs and SMS delivery are external dependencies; if blocked, distribute only authorized test builds and document reduced scope. No automatic sync release without explicit privacy and policy approval. Android pilot by 31 December remains the minimum gate; iOS is targeted in parallel, but do not delay Android solely for iOS-specific tooling, policy or costs. Record iOS as unverified/unreleased until its own gates pass. No extra paid spend without approval.

No Rust-specific dependency may delay MVP. Unavailable iOS tooling remains an iOS release blocker, not a reason to delay Android. Never claim an unverified platform is supported.

After target date: maintenance and pilot evaluation only unless owner authorizes expansion; no competing product roadmap commitment.

## Additional release acceptance (approved)
Implement registry and first-session optional disclosure in G1–G2, one-way permission/ownership tests in G3, OC1–OC12 and reviewer evidence in G4–G5 per [OFFICIAL-CONTACTS.md](OFFICIAL-CONTACTS.md). No collective official auto-sync unless review gates passed; no delay or scope creep from this optional mode. Confirm actual authorized official details privately before pilot.
