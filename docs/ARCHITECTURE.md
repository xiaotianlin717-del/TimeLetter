# Architecture

## Implemented

```mermaid
flowchart LR
  Browser["Browser"] --> Next["Next.js App Router"]
  Next --> UI["Responsive landing page and composer"]
  UI --> Rules["Calendar arithmetic and validation"]
  UI --> LocalStorage["Browser localStorage"]
```

The route is server-rendered, with interactive behavior isolated in a client component. Browser storage is used only after hydration. The repository currently has no API routes, database, authentication, background worker, object store, or external provider.

## Production target (not implemented)

```mermaid
flowchart LR
  Browser --> Web["Next.js Web/API"]
  Web --> Auth["Verified session"]
  Web --> Service["Letter service"]
  Service --> DB["PostgreSQL + RLS"]
  Service --> Storage["Private object storage"]
  Service --> Queue["Durable reminder tasks"]
  Worker["Independent worker"] --> Queue
  Worker --> Email["Email provider adapter"]
```

For private letters, owner checks, deletion state, and authoritative database time must be checked together before content or attachment access. Private content must not be included in list payloads, prefetched responses, public caches, or operational logs. The worker must not be required for a letter to become readable after its due time.

## Deferred decisions

Select authentication, PostgreSQL hosting, private object storage, key management, email provider, queue/lease policy, retention and backup objectives only after service owners, deployment region, costs, and operational responsibilities are known. No production guarantee should be inferred from this target diagram.
