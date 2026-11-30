# Rust core — contract, verification and adoption gate

Implementation specification, not a claim that code, builds or benchmarks already exist. Product scope and deadline unchanged. Sole initial Rust use case: pure contact reconciliation planner.

## Boundaries
- crates/contacts-core/Cargo.toml, src/lib.rs, src/models.rs, src/reconcile.rs, tests/ and benches/ only as needed.
- apps/mobile: typed Dart SyncPlanner interface; generated bridge isolated in separate module/crate if tooling requires. Generated types must not leak across UI/domain.
- tests/fixtures/sync: shared synthetic fixtures.

The Dart client will obtain every page of the server-authorized desired set, validate generation and completeness, and read only app-managed mapping metadata. There is no total product cap; transport pages and planner batches remain bounded for memory and responsiveness. Rust accepts immutable bounded input and returns deterministic typed plan/error; no side effects. Dart owns OIDC, network, storage, selection, permissions, system calls, journal and retry. No Rust network, storage, threads/async runtime, platform permissions, cryptography or custom unsafe in pure crate (forbid(unsafe_code)). No raw phone, email, name, OAuth token or personal device contact list across bridge. Opaque UIDs, versions and optional fingerprints remain sensitive; never log them. Verify generated glue handles errors/panics; no silent error swallowing.

## Input/output contract
- Input: schema version, opaque snapshot/generation ID, bounded planner batch of desired {uid, version, optional fingerprint} entries, proven-managed mappings for that batch, completeness/authority marker and explicit authorized removals. Account identity/scope belongs to Dart; pass only account-scoped data. The planner batch size is an engineering bound, not a contact quota; Dart stages all pages and applies safe batches under one complete generation. Version is monotonic server-issued revision, not device clock. Define concrete bounded types; reject duplicate UIDs in either batch, invalid IDs, excess batch sizes and unsupported schemas. Never infer identity by phone/name.
- Output: generation and operations sorted by UID: insert, update, remove, unchanged; updates/removals carry expected local revision/fingerprint; inserts require absence. Errors produce no operations. No platform contact IDs in Rust.
- Complete desired set: all pages for the full authorized selection under one generation. Absence may imply removal only when the protocol explicitly guarantees membership semantics. Partial, changed-generation, non-authoritative or failed results never imply deletion; MVP rejects incomplete reconciliation without writes. Explicit revocations authenticated, current and unambiguous; process only through validated authoritative plan; never trust arbitrary flags. Reject conflicting desired/revoked UIDs.
- Lower remote revision is stale/conflicting input, not downgrade. Equal revision with inconsistent fingerprint is conflict; higher revision means update. Duplicate UID rejected, not guessed away. Stable deterministic ordering.
- Dart rechecks generation, account, scope, permissions, current authorization, ownership and local preconditions per batch; journal idempotent writes and confirm outcomes. Never edit unmanaged records or blindly retry partial apply. Stale plan discarded/recomputed; no alternate-engine retry after writes.

## Validation
Pure unit tests, fixture parity and integration on real Android/iOS where available. Include empty sets, exact matches, insertion/update/removal, complete empty authoritative set, partial and changed-generation snapshots, multi-page scopes above 500, duplicate/malformed ID, stale/equal conflicting version, excluded/self/revoked records, stable ordering, idempotency, permission revocation, interrupted apply and account switch. Verify no unrelated contact reads/writes. Device tests must prove mapping ownership; planner tests alone cannot certify it.

Select stable Rust against pinned Flutter/bridge; commit rust-toolchain.toml, Cargo.lock, Dart lockfile and generated-binding policy when scaffolded. Run cargo fmt --check, cargo clippy --all-targets --locked -- -D warnings, cargo test --locked and bridge generation/platform builds. Audit minimal dependencies for licenses/vulnerabilities. Do not claim CI is configured before creation and execution.

## Adoption gate — G0 (1 December 2026)
Time-box integration spike. Implement equivalent Dart reference and Rust candidate with identical inputs/output; reference is tests/benchmark only, not a second shipping engine. Pin build config and record device/OS/ABI, versions, fixture seed, at least 30 measured runs after warmup, p50/p95 wall time, peak process memory using consistent documented method, release artifact size per equivalent ABI and reproducibility. Measure isolated planner and end-to-end bridge, cold initialization separately. Workloads: 100, 500, 1,000 and 10,000 synthetic contacts, including staged multi-page runs. Representative low/mid-range Android hardware; iOS measures before iOS release. Publish actual results and limitations.

Provisional engineering budgets, NOT measured baselines: 500-record planner + bridge p95 <= 50 ms on designated device in release mode; Rust-specific compressed per-ABI size growth <= 5 MiB; investigate >10% latency or memory regression beyond noise. Retain only if correctness/security gates pass, Android build reproducible, iOS path demonstrated or explicitly blocked by tooling (validate before release), and at least one meaningful measured improvement (e.g. >=20% p95 latency or incremental peak memory reduction at relevant workload above noise) OR independently testable engineering benefit beyond portfolio appeal documented in ADR with no unacceptable regression. Threshold changes require documented rationale and owner review.

If spike misses deadline, benchmarks unavailable, safety fails or no substantive benefit established, ship single simple Dart planner behind same interface; defer native Rust integration. Rust may remain an isolated experiment on a branch, not bundled. No dual production engines, new features, subscriptions or services. Never delay 31 December delivery.

References:
- https://doc.rust-lang.org/stable/book/ch04-00-understanding-ownership.html
- https://doc.rust-lang.org/cargo/commands/cargo-test.html
- https://docs.flutter.dev/interop
- https://pub.dev/packages/flutter_rust_bridge
- https://cjycode.com/flutter_rust_bridge/quickstart
