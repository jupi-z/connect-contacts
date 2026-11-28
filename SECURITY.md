# Security policy

The project is pre-release; no supported production versions yet.

Report suspected vulnerabilities using GitHub private vulnerability reporting if enabled, or contact the maintainer privately via the GitHub profile. Do not open a public issue containing exploit details, credentials, contact lists or personal data. Include a minimal synthetic reproduction, impact and affected version. Do not test against real users or production infrastructure without authorization.

Maintainer release gates: least privilege, deny-by-default Firestore rules, authenticated and rate-limited server endpoints, strict field validation, account deletion, abuse controls, secrets scanning, dependency review, no PII in telemetry and tested backups/recovery. See docs/PRIVACY.md. Enable private vulnerability reporting before pilot; do not claim it is currently enabled.
