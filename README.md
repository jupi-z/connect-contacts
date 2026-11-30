# Connect Contacts

Connect Contacts is a cross-platform professional directory and opt-in contact synchronization app, starting in the Democratic Republic of the Congo. The mobile app has not been scaffolded yet. The backend is being prepared as a portable, self-hostable TypeScript API, PostgreSQL database and Keycloak identity service.

The objective of the sovereign architecture is to keep application data, identity, backups and runtime under infrastructure controlled by the operator. It does not imply that a server has been procured or deployed. Google/Apple federation, third-party SMS and hosted email are excluded from the default setup; each would introduce an external provider and weaken full sovereignty. No production service or release is claimed.

## Product and engineering documents

- [Product requirements](docs/PRODUCT.md)
- [Architecture decisions](docs/ARCHITECTURE.md)
- [HTTP API and data contract](docs/BACKEND-CONTRACT.md)
- [OpenAPI 3.1 contract](docs/openapi.yaml)
- [Self-hosting and operations](docs/SELF-HOSTING.md)
- [Delivery plan and open gates](docs/DELIVERY.md)
- [Privacy and security requirements](docs/PRIVACY.md)
- [Official contacts and one-way sync](docs/OFFICIAL-CONTACTS.md)
- [Rust core contract](docs/RUST-CORE.md)
- [ADR 0001: bounded Rust adoption](docs/adr/0001-rust-core.md)
- [Future roadmap](docs/ROADMAP.md)
- [Contributor instructions](AGENTS.md)

## Local development

Requirements: Node.js 22, npm and Docker Compose. Copy `.env.example` to `.env`, replace every development secret with a random value, then start PostgreSQL and Keycloak:

```sh
docker compose up -d postgres keycloak
docker compose --profile ops run --rm migrate
npm ci
npm run dev
```

The API listens on `http://localhost:3000`; Keycloak's local development console is at `http://localhost:8080`. The imported realm has no users, Google/Apple providers or production credentials. Create disposable local users in Keycloak for manual development. The phone-verification API stays unavailable until a locally operated SMS gateway and OTP pepper are configured. Do not point this development realm or database at real user data.

For a production topology, TLS proxy, secret delivery, backups, monitoring and recovery procedures, see [Self-hosting and operations](docs/SELF-HOSTING.md). Docker's `start-dev` Keycloak mode is development-only.

## Scope and ownership

The MVP requires private-by-default profiles; explicit field-level publication consent; verified professional phone before publication; directory search; optional device-local contact synchronization; profile sharing; account deletion; blocking/reporting and minimal moderation. Address books remain on the device and the backend has no total contact cap. Per-request page and batch sizes stay bounded.

The project is open source under [AGPL-3.0-only](LICENSE), with licensing details in [LICENSING.md](LICENSING.md). Copyright ownership and service operation remain separate. No affiliation with Google, Apple, Supabase or other vendors is implied.
