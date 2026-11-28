# Instructions for Codex and contributors

## Mission and scope
Build Connect Contacts, cross-platform (Android and iOS) professional profile, directory and opt-in contact synchronization. Deliver a testable MVP by 2026-12-31. Never implement future features from docs/ROADMAP.md without explicit owner approval. Preserve independent deployment and data; no runtime dependency on Monarque Connect, Zamurek or any other product. Treat docs/PRODUCT.md as scope and acceptance authority, docs/ARCHITECTURE.md as the technical baseline, docs/PRIVACY.md as release gates and docs/DELIVERY.md as execution sequence.

## Working rules
- Begin by inspecting the repository and current official Flutter/Firebase/Android/Play docs; select compatible stable versions, pin and record them. No invented API or dependency versions.
- Work in focused PRs; keep main buildable. Add tests for every critical behavior and document decisions and deviations. Do not report a check as passed without executing it.
- French-first accessible UI, English code/docs, translation keys. Use a restrained visual identity; no generated or copied third-party branding without documented rights.
- Follow AGPL-3.0-only and CLA policy; keep LICENSE intact, preserve notices. Copyright ownership and operator roles are separate.
- No secrets, production credentials, real PII or fabricated test results in public repo; use Firebase emulators and synthetic fixtures. No paid resource provisioning, SMS sending to real numbers, public deployment, store submission, or legal acceptance on behalf of owner without explicit authorization.
- Default to the simplest maintainable architecture: typed feature boundaries, repository interfaces, shared contact adapter with a compatible Flutter plugin or minimal Kotlin/Swift bridges, explicit state/error handling. Avoid speculative microservices.
- Do not request broad contact access until user has seen contextual disclosure and explicitly enabled sync. Never upload/read unrelated address book entries. No scraping or mass export endpoints. No auto-publication of phone/email.
- Never remove, edit or overwrite unmanaged contacts. Fail closed on permission, authorization or verification errors. A vCard/intent fallback is required but does not satisfy the automatic-sync acceptance criterion.
- Keep CI minimal with read-only token, pinned trusted actions, formatting/analyze/tests/emulators, Android debug build and iOS simulator build on macOS when available. Never expose credentials to fork PRs. Report failures accurately.

## Definition of done
Acceptance matrix in docs/PRODUCT.md plus green executed checks, documented setup, security rule negative tests, device sync validation on each supported platform, release notes and explicit outstanding blockers. Stop and document if any privacy, cost or platform gate cannot be met. Do not silently broaden or weaken requirements.
