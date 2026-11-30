# Instructions for contributors

## Mission and technical baseline
Build Connect Contacts as a French-first, cross-platform professional directory and opt-in contact synchronization app. Preserve docs/PRODUCT.md as product scope, docs/ARCHITECTURE.md as the technical baseline, docs/PRIVACY.md as release gates, docs/BACKEND-CONTRACT.md as the HTTP/data source of truth and docs/DELIVERY.md as the execution order.

Backend baseline: portable Fastify/TypeScript API, PostgreSQL migrations and self-hosted Keycloak/OIDC. Do not introduce Firebase, Supabase or another hosted runtime/data/auth dependency unless the owner explicitly revisits the sovereignty decision. Keep SQL portable and data export/restore practical. Local Docker Compose is development only; do not describe it as production-ready.

## Working rules
- Inspect current source and authoritative documentation for version-sensitive APIs before implementing. Pin dependencies and record consequential choices. Do not claim a check passed unless it was run.
- Keep focused changes buildable, preserve licensing and copyright notices, and document behavior/operations changes alongside code.
- Do not add or run tests unless the user asks for testing/verification. When asked, use synthetic fixtures and report commands/results precisely.
- French-first accessible UI, English code/docs, translation keys. Preserve approved brand assets and rights.
- Never commit secrets, production credentials, real personal data, fabricated evidence or private contact records. Use `.env.example` with placeholders and keep `.env` out of version control.
- No paid resource provisioning, SMS to real people, public deployment, store submission or legal acceptance on behalf of the owner without explicit authorization.
- No runtime dependency on Monarque Connect, Zamurek or another product. The mobile app cannot contain database or Keycloak administration credentials.
- Use typed feature boundaries, explicit state/error handling, parameterized SQL and server-side validation/authorization. Avoid speculative microservices.
- Profiles are private by default. Never auto-publish phone/email. Verify phone possession, but do not imply professional credential verification. A consented directory view is the only public profile projection.
- Never upload, read or modify unrelated contacts. Do not remove, edit or overwrite unmanaged device contacts. Fail closed on permission, authorization, verification, incomplete sync or stale generation. No total contact cap; individual transport pages/batches remain bounded.
- OIDC tokens must validate issuer, signature, audience/client, expiry and algorithm. Moderator claims come from trusted Keycloak operator assignment. Keep administrative credentials server-side.
- Logs must not contain tokens, OTPs, phone/email, profile text, report details or address-book data. Rate-limit user-controlled operations; avoid bulk export and unrestricted enumeration.
- Follow docs/RUST-CORE.md and docs/adr/0001-rust-core.md. The only possible Rust scope is a small pure contact planner behind a Dart interface, gated by parity/performance evidence. Do not move auth, network, persistence, phone normalization, platform permissions or OS contact writes to Rust. Do not maintain two production planners.
- Honor docs/OFFICIAL-CONTACTS.md: individual user-directed saves, optional first-session choices, no app lockout, official collective sync off by default, no broad contact reads/uploads/writes, no forced re-add and audited authorization provenance.

## Release gates
Product acceptance matrix plus requested checks, setup docs, security review, real Android/iOS sync evidence, privacy/legal review, release notes and known blockers. Never claim external validation or production readiness without evidence. Preserve the owner's data and existing remote projects unless explicitly asked to change/delete them.
