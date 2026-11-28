# Instructions for Codex and contributors

## Mission and scope
Build Connect Contacts, cross-platform (Android and iOS) professional profile, directory and opt-in contact synchronization. Deliver a testable MVP by 2026-12-31. Never implement future features from docs/ROADMAP.md without explicit owner approval. Preserve independent deployment and data; no runtime dependency on Monarque Connect, Zamurek or any other product. Treat docs/PRODUCT.md as scope and acceptance authority, docs/ARCHITECTURE.md as the technical baseline, docs/PRIVACY.md as release gates and docs/DELIVERY.md as execution sequence.

## Working rules
- Begin by inspecting the repository and current official Flutter/Firebase/Android/Apple/Rust and Flutter Rust Bridge docs; select compatible stable versions, pin and record them. No invented API or dependency versions.
- Work in focused PRs; keep main buildable. Add tests for every critical behavior and document decisions and deviations. Do not report a check as passed without executing it.
- French-first accessible UI, English code/docs, translation keys. Use a restrained visual identity; no generated or copied third-party branding without documented rights.
- Follow AGPL-3.0-only and CLA policy; keep LICENSE intact, preserve notices. Copyright ownership and operator roles are separate.
- No secrets, production credentials, real PII or fabricated test results in public repo; use Firebase emulators and synthetic fixtures. No paid resource provisioning, SMS sending to real numbers, public deployment, store submission, or legal acceptance on behalf of owner without explicit authorization.
- Default to the simplest maintainable architecture: typed feature boundaries, repository interfaces, shared contact adapter with a compatible Flutter plugin or minimal Kotlin/Swift bridges, explicit state/error handling. Avoid speculative microservices.
- Follow docs/RUST-CORE.md and docs/adr/0001-rust-core.md. Build one pure Rust crate for contact-plan computation and duplicate UID validation; do not migrate auth, UI, Firebase, storage, platform permissions or OS contact writes to Rust. Use existing vetted phone normalization; defer vCard parsing and further Rust modules. No custom unsafe code in the core or handwritten FFI when generated bindings suffice; no extra runtime/network dependencies. One batched typed call off the UI thread; generated glue isolated and reviewed.
- Time-box Rust spike to G0. Measure full bridge overhead against equivalent Dart reference on synthetic fixtures. If gates fail, choose one Dart planner behind the same interface; never maintain two production engines or retry mutations with another engine. Do not delay December MVP for Rust.
- Do not request broad contact access until user has seen contextual disclosure and explicitly enabled sync. Never upload/read unrelated address book entries. No scraping or mass export endpoints. No auto-publication of phone/email.
- Never remove, edit or overwrite unmanaged contacts. Fail closed on permission, authorization or verification errors. A vCard/intent fallback is required but does not satisfy the automatic-sync acceptance criterion.
- Keep CI minimal with read-only token, pinned trusted actions, formatting/analyze/tests/emulators, Android debug build and iOS simulator build on macOS when available. For Rust changes run cargo fmt --check, cargo clippy --all-targets --locked -- -D warnings, cargo test --locked, bridge-generation consistency and platform build checks; pin Rust and bridge versions and audit dependencies. Never expose credentials to fork PRs. Report failures accurately.

## Definition of done
Acceptance matrix in docs/PRODUCT.md plus green executed checks, documented setup, security rule negative tests, device sync validation on each supported platform, release notes and explicit outstanding blockers. Stop and document if any privacy, cost or platform gate cannot be met. Do not silently broaden or weaken requirements.

- Apply docs/OFFICIAL-CONTACTS.md (owner-approved amendment): first-session optional choices, no app lockout, registry in-app by default, individual system save baseline, collective official sync off unless separately reviewed and consented; no unrelated contact reads/uploads/writes, no forced re-add. Test OC1–OC12 and never bypass store policy.
