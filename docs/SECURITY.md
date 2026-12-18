# Security and Privacy Status

## Data handled in the prototype

Letter title, names, body, date, and update time may be saved to the current browser's `localStorage`. The data is not encrypted by this application, does not have account-level access control, and may be exposed to anyone using that browser profile or to other same-origin scripts. Do not enter real private correspondence.

## Implemented controls

- User input is rendered as React text, not injected as HTML.
- Title, participant names, body, and date are validated in the UI before manual save.
- The application has no file upload, analytics SDK, email, payment, or external content service.
- The prototype clearly discloses local-only storage and the absence of a real time lock.
- No third-party image, font, or icon asset is bundled.

## Not implemented / launch blockers

- Authentication, verified sessions, account recovery, and authorization.
- Server-authoritative time checks, database row-level security, and protected content APIs.
- Application-layer encryption, key management, private object storage, and signed download controls.
- CSRF/rate-limit strategy for authenticated APIs, security headers review, and audit logging.
- Durable task processing, email/webhook verification, data deletion/export, backups, restore drills, and monitoring.
- Independent security review, dependency/license review, and production incident response.

The frontend's locally computed date is a display/validation convenience only. It is not a security boundary and must never authorize access to sealed content.

## 2026-12-18 source release checks
- Validated draft fields and reject malformed stored data before writing; retain malformed storage rather than silently discarding it.
- Save pending edits on close and attempt synchronous local save on pagehide; local browser storage still lacks transaction guarantees and encryption.
- React text rendering verified with a synthetic HTML injection example; no external requests in the tested flow.
- Basic security headers checked on actual HTTP response: nosniff, frame-deny, referrer-policy, restricted permissions, partial CSP. No full script CSP or production HSTS asserted.
- The source release does not include installed dependencies, binaries or build output. npm audits cover known dependency advisories only; production security and platform authorization remain separate.
