# Connect Contacts

**A living professional directory and contact synchronization app.**

Connect Contacts is a cross-platform (Android and iOS), open-source project created by Ameno Kizele. Its purpose is to make professional contact details easy to discover, share and keep up to date, starting in the Democratic Republic of the Congo.

**Status:** pre-development; target is a usable pilot MVP by 31 December 2026. No production service, application download or verified release is claimed yet.

## MVP
- Sign in with Google; create and edit a professional profile.
- Verify a professional phone number before publishing it as verified.
- Discover consenting professionals by name, profession, sector and city.
- Synchronize selected or explicitly opted-in groups of contacts with the device address book, subject to platform permissions.
- Share a profile with QR code and vCard.
- Control visibility, revoke sharing, block/report abuse and delete an account.
- Minimal moderation administration.

The hosted service is intended to be operated by Monarque Group S.A.S. under an agreement with the individual rights holder. This repository is not a transfer of ownership.

## Start here
- [MVP specification](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Rust core contract and adoption gate](docs/RUST-CORE.md)
- [ADR 0001: bounded Rust adoption](docs/adr/0001-rust-core.md)
- [Implementation plan](docs/DELIVERY.md)
- [Future roadmap](docs/ROADMAP.md)
- [Privacy and security requirements](docs/PRIVACY.md)
- [Agent instructions](AGENTS.md)
- [Contributing](CONTRIBUTING.md)

## Development
The application has not yet been scaffolded. The implementation plan defines Flutter/Dart for Android and iOS, Firebase, and a small gated Rust core for deterministic contact reconciliation. No performance gain is claimed before measurement. Setup commands and reproducible build instructions must be added with the first implementation PR; no cloud credentials are included here.

## Licensing
Copyright © 2026 Ameno Kizele. Original project code is offered under [AGPL-3.0-only](LICENSE), with a separate commercial licensing option for code for which the rights holder can grant such rights. See [LICENSING.md](LICENSING.md) and [COPYRIGHT.md](COPYRIGHT.md). Third-party dependencies remain subject to their own licenses. This public source code does not include or grant access to production data, credentials or services.

No affiliation with or endorsement by Google is implied.

## Official contacts and privacy
See [official contacts and one-way sync](docs/OFFICIAL-CONTACTS.md): featured official profiles, optional user-directed saving and no collection of personal address books. Permissions are optional for use of directory/account; native sync requires applicable authorization.
