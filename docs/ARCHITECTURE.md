# Architecture

## Runtime topology

```
┌────────────────────┐        HTTPS/JSON        ┌─────────────────────────┐
│ React SPA (Vite)   │ ───────────────────────► │ Express API (MVC)       │
│ :5173              │ ◄─────────────────────── │ :5000                   │
│  • Router          │      WebSocket (Socket.IO)│  routes → controllers   │
│  • AuthContext     │ ◄═══════════════════════► │  → models (Mongoose)    │
│  • Socket.IO client│                           │  services (realtime)    │
└────────────────────┘                          └───────────┬─────────────┘
                                                            │
                                      Atlas ──► local Mongo ──► memory Mongo
```

## Connection resilience

`server/src/config/db.js` tries candidates in order:

1. `MONGODB_URI` (Atlas) with a 6s server-selection timeout.
2. `mongodb://127.0.0.1:27017/eventsphere` (local).
3. `mongodb-memory-server` (optional dependency; works offline after binary cache).

The successful candidate is logged and exposed on `/api/health`. Seed data is inserted
only when the `users` collection is empty, so restarts never duplicate records.

## Request lifecycle

1. Helmet → CORS → compression → JSON body (1MB) → cookie parser → morgan.
2. `/api/*` router → per-route `auth` + `allowRoles(...)` guards.
3. zod schema validation (`validate(schema)`) normalises `req.body`.
4. Controller → model queries / service calls.
5. `notify(userId, …)` persists a Notification and emits `notification:new` to socket room
   `user:<id>`; `broadcastExpo(expoId, …)` emits floor-plan/schedule events to `expo:<id>`.
6. Central error handler maps `ApiError`, Mongoose validation/duplicate errors and unknown
   errors to `{ success:false, message, details? }`.

## Frontend structure

```
client/src/
  app/            route table + guards
  components/     design-system primitives + domain components
  context/        AuthContext (session + socket lifecycle)
  hooks/          useRealtime, useMediaQuery, useCountdown
  lib/            axios client, socket factory, formatters
  pages/          public, auth, app (dashboard, admin, exhibitor, attendee)
```

- **AuthContext** bootstraps from `localStorage.eventsphere_token`, fetches `/auth/me`,
  opens exactly one Socket.IO connection, and closes it on logout.
- **Axios interceptor** attaches the bearer token and redirects to `/login` on 401.
- Every route that needs a session is wrapped in `<ProtectedRoute>`; role-specific areas
  additionally use `<RoleRoute roles={[...]}>`.
- Pages fetch through `lib/api.js`; mutations show toasts and optimistically refresh lists.

## Security

- bcrypt cost 12, password never serialised.
- JWT (7 days) signed with `JWT_SECRET`; socket handshake validates the same token.
- Helmet, strict CORS (`CLIENT_URL` allow-list), auth rate limit (20/15min), global API
  limit (600/15min), 1MB JSON cap, 5MB upload cap with MIME allow-list.
- Ownership checks on conversations, applications, registrations; role guards on writes.
- Reset tokens stored as SHA-256 hashes with 30-minute TTL.

## Real-time events

| Event | Room | Consumer |
| --- | --- | --- |
| `notification:new` | `user:<id>` | topbar bell, toasts |
| `message:new` | `conversation:<id>` + `user:<id>` | chat thread, unread badge |
| `booth:updated` | `expo:<id>` | floor plan |
| `schedule:updated` | `expo:<id>` | schedule tabs |
| `application:updated` | `user:<id>` + `expo:<id>` | exhibitor status, admin inbox |

## Known trade-offs

- Reset emails are logged/stubbed instead of using SMTP; token flow is fully functional.
- Uploads are local disk (stateless deployment would use S3/Cloudinary).
- Analytics are computed on demand from indexed collections; a production system would
  move to materialised daily aggregates.
