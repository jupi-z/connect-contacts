# Future roadmap — deliberately outside the 2026 MVP

This document records possibilities, not commitments. No implementation before the MVP gate or without explicit owner approval, validation of demand, sustainable funding and privacy/security review. Keep the app independent; integrate via versioned, least-privilege APIs only when justified.

| Phase | Candidate capabilities | Prerequisites |
|---|---|---|
| 1 — pilot stabilization | better search and taxonomy, reliable sync, improved onboarding, accessibility, support, low-bandwidth optimization | device tests, pilot evidence, cost measurements |
| 2 — professional network | organization pages, verified professional credentials distinct from phone verification, private company directories, favorites, invitations and mutual connections, multilingual support | moderation capacity, platform feasibility, consent model |
| 3 — commercial opportunities | service listings, requests for quotes, business matching, tenders, recruitment, optional messaging, premium visibility and business subscriptions | anti-spam, trust, pricing experiments, dispute/moderation model |
| 4 — ecosystem | MonarqueAuth optional integration, Connect API/webhooks, opt-in Zamurek and HappiGuest referrals, business tools and integrations | independent identity preserved, consent, agreements, stable APIs |
| 5 — expansion | additional provinces and African countries, regional phone/address formats, local language support, partner networks | demonstrated retention, local legal and operational readiness |

## Potential future Rust work (not committed)
Only after profiling and demonstrated need: larger local indexes, richer phone normalization, deduplication heuristics, vCard parser or reuse of pure crate in other products under appropriate licensing. Rust backend, custom cryptography and new native services are explicitly outside MVP. Each extension needs separate ADR, benchmarks, dependency/license review and owner approval. Do not build placeholders.

## Evolution guardrails
Android and iOS are MVP architecture targets, not roadmap features; any blocked iOS distribution or validation remains a tracked release dependency, not an invitation to expand the product scope. Free core profile/directory/sync is the initial product principle. Never monetize raw contact lists. Premium prices and conversion rates remain hypotheses. No mandatory migrations to other Monarque services. No social feed or speculative microservices without evidence. Retain UID stability, schema versioning, portable domain model and migration tests; do not build unused future modules today.

Evaluate each phase against activation, useful new contacts (consented self-report), retention, sync success, abuse reports, deletion success, cost per active user and operator capacity. Revisit priorities after pilot; future phases have no committed calendar.
