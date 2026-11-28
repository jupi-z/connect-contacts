# ADR 0001 — Bounded Rust adoption

Status: accepted design direction; production adoption conditional on validation.
Date: 2026-11-28.

## Context
Connect Contacts needs a small deterministic contact reconciliation engine across Android and iOS. At the 500-contact cap Dart is already credible; Rust performance and memory advantages are hypotheses, not project results. Deadline and privacy outrank technology selection.

## Decision
Use Flutter/Dart for UI, orchestration, authentication, Firebase, authorization and device writes. Evaluate one independent Rust crate, contacts-core, for pure reconciliation and duplicate UID validation; generated flutter_rust_bridge bindings behind a Dart SyncPlanner interface. No custom unsafe in the pure crate. Prefer standard library; add dependencies only for demonstrated need with license/security review. Phone normalization remains in existing vetted validation layer, not a duplicate implementation; phone is never profile identity. No Rust server, storage layer, crypto, vCard engine, search engine or platform SDK binding in MVP.

## Alternatives
- Dart only: lowest integration cost; contingency if Rust fails gate.
- Rust everywhere: rejected (unnecessary integration and operations).
- Hand-written FFI: rejected by default (generated bindings reduce custom boundary code, not all risk).

## Consequences
Native builds, code generation, dependency review and FFI overhead. Time-boxed spike and measured decision by G0. Retain Rust only if correctness, security, builds and end-to-end performance are acceptable and meaningful benefit documented. Otherwise choose Dart alone and revisit after MVP approval. Do not ship duplicate engines, incur recurring paid tooling or delay MVP. See ../RUST-CORE.md for proposed quantitative gates and tests.

References:
- https://doc.rust-lang.org/stable/book/ch04-00-understanding-ownership.html
- https://docs.flutter.dev/interop
- https://pub.dev/packages/flutter_rust_bridge
- https://cjycode.com/flutter_rust_bridge/quickstart
