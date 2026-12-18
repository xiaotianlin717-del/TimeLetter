# Local Development and Deployment Status

## Local development

Requires Node.js 24 and npm. From the project root:

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`. Verification commands: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

## Production deployment

No hosting account, domain, database, object store, email provider, or production secrets were provided. Nothing has been deployed online. The current localStorage-only prototype is not suitable for storing real private letters or for production use.

Before a production deployment, implement and test authentication and server-side authorization, PostgreSQL migrations/RLS, private object storage, a durable worker and email adapter, backups/restore, error monitoring, security headers, operational runbooks, and truthful privacy/retention terms. Then configure authorized provider credentials and verify the complete flow in a staging environment before public launch. No paid resources or external services were provisioned.
