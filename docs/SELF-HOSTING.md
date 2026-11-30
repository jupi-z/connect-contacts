# Self-hosting and operations

## Intended ownership boundary

The application backend can run on infrastructure chosen and administered by the operator: API, PostgreSQL, Keycloak, backups and logs. The repository does not require Firebase, Supabase or another hosted application backend. Sovereignty still depends on where the server, DNS, SMTP/SMS transport, backups and operator devices are located and who can access them. A third-party identity, SMS or email provider must be treated as an explicit exception.

No server or domain has been selected yet. Current Compose is for local development only. It deliberately binds API/Keycloak to `127.0.0.1`; Postgres has no host port.

## Local startup

1. Install Node.js 22, Docker Engine/Desktop and Docker Compose v2.
2. Copy `.env.example` to `.env` and generate unique random secrets for each variable. Keep `.env` out of Git and do not reuse production secrets locally.
3. Start local infrastructure and wait for the health checks:

   ```sh
   docker compose up -d postgres keycloak
   ```

4. Apply the versioned SQL migration:

   ```sh
   docker compose --profile ops run --rm migrate
   ```

5. Install dependencies, build and start the API:

   ```sh
   npm ci
   npm run build
   npm run dev
   ```

The local API is `http://localhost:3000`; Keycloak's development console is `http://localhost:8080`. Postgres is exposed to the host only on loopback (`127.0.0.1:5432`) for local Node development and remains unreachable from other machines. The local realm is imported from `infra/keycloak/realm-connect-contacts.json`; its local account registration is enabled for disposable testing. Configure a native PKCE client callback only for your local app while developing. Never use this realm or its development HTTP issuer in production.

## Secrets and minimum roles

`.env.example` lists the local configuration contract. Use a secrets manager or root-readable environment file on the eventual server. Do not place secrets in Docker image layers, compose files, command history, logs, Figma, mobile bundles or source control. API database role `cc_api` receives DML access; migration role `cc_migrator` owns application schema. PostgreSQL superuser stays inside the database administration boundary.

The imported Keycloak `connect-contacts-admin-api` service account is intentionally not assigned broad admin roles automatically. For account deletion, an operator must generate its secret in Keycloak, store it in `KEYCLOAK_ADMIN_CLIENT_SECRET`, then grant only the minimum realm-management privilege required to find/delete users. Treat this secret like an identity-administration credential and rotate it. Assign the `moderator` realm role to human moderators through the trusted Keycloak console; no client can self-assign it. The realm requires a 12-character mixed-case password with a digit and special character. Email login and reset are off until a locally operated, verified SMTP flow is configured.

## Production preparation checklist

Before real accounts or personal data:

- Choose an operator-controlled server and a supported PostgreSQL 18 minor release. Document its physical jurisdiction, administrators, retention and incident contact.
- Put a maintained reverse proxy in front of API and Keycloak, configure valid TLS certificates, HSTS, request limits, timeouts and a stable HTTPS OIDC issuer. Configure Keycloak in production mode with hostname strictness; remove `start-dev`, bootstrap admin credentials and direct public ports.
- Keep `/health/live` and `/health/ready` on an operator-only network path where possible. `/health/ready` also applies a bounded per-process source-address limit; configure a global reverse-proxy limit because the in-process guard is not shared across API replicas.
- Keep Postgres on a private network. Restrict inbound ports, apply host security updates, SSH key policy, firewall rules and least-privilege container execution. Pin reviewed image digests and update them through a documented maintenance window.
- Set `NODE_ENV=production`, TLS-verified `DATABASE_URL`, exact `ALLOWED_ORIGINS`, `OIDC_ISSUER`/JWKS configuration, and appropriately sized DB pool. Never set a public wildcard CORS origin or trust proxy headers from the open Internet.
- Configure secrets outside Compose and source control. Separate database, Keycloak admin, SMTP and SMS credentials.
- Define encrypted, access-controlled, offsite backups and retention; schedule PostgreSQL base backups/WAL archiving appropriate to the service. Practice restoring a backup to an isolated host and record recovery time/data-point objectives before claiming recovery readiness.
- Monitor service availability, disk, database connections, failed login patterns, backup freshness and certificate expiry without logging sensitive payloads. Define an operator response path.
- Complete review of privacy notice, operator/data-controller agreement, deletion and backup-retention language; verify DRC and any cross-border obligations with qualified counsel.
- Deploy synthetic staging data first. Validate Android and iOS sign-in, native contact permissions, staged complete sync, revocation, block/report, account deletion, restored backups and device behavior before a pilot.

Do not claim production readiness until these checks are evidenced. Compose does not implement TLS, automatic backups, alert delivery, high availability or disaster recovery.

## Database lifecycle

- Add a new numbered migration for every schema change. Never edit a migration whose checksum has already been applied; the runner will reject it.
- Apply migrations using `MIGRATION_DATABASE_URL` under the migration role and inspect `npm run db:status`. Keep the API role away from DDL privileges.
- Back up before applying a production migration. Prefer expand/migrate/contract changes so an older API can run during rollback.
- Treat a restore as an incident-sensitive operation: use an isolated target first, verify schema and application behavior, then follow an explicitly approved cutover plan.

## Providers and full sovereignty

The bundled realm has no social login, no SMTP and no SMS provider. Local Keycloak username/password runs without an identity processor. Password resets and verified email need a mail system; phone verification needs an SMS gateway. An operator-run SMTP relay or GSM/SMPP gateway can remain under operator control, while mobile network delivery itself depends on the carrier. Hosted Google/Apple login, a hosted SMS API or a hosted mail API moves some data outside this boundary and must be deliberately reviewed.
