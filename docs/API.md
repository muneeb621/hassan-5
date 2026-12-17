# EventSphere API Reference

## Overview

EventSphere provides a RESTful API for managing expos, exhibitors, attendees, sessions, booths, applications, registrations, conversations, notifications, and feedback. The API follows MVC architecture with Express and Mongoose, using JWT Bearer tokens for authentication.

**Base URL:** `http://127.0.0.1:5000/api`

All API responses follow a consistent envelope format:

```json
{ "success": true, "message": "...", "data": { ... } }
```

or for list endpoints:

```json
{ "success": true, "data": { "items": [...], "pagination": {...} } }
```

Some named list endpoints return directly:

```json
{ "success": true, "data": { "items": [...], "unread": N } }
```

---

## Authentication

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/auth/register` | public | `{ name, email, password, role? }` | Register a new user |
| `POST` | `/auth/login` | public | `{ email, password }` | Login, returns JWT token |
| `GET` | `/auth/me` | Bearer | none | Current user profile |
| `POST` | `/auth/forgot-password` | public | `{ email }` | Send reset token |
| `POST` | `/auth/reset-password/:token` | public | `{ password }` | Reset password with token |
| `PATCH` | `/auth/change-password` | Bearer | `{ currentPassword, newPassword }` | Change password |

**Role values:** `admin`, `organizer`, `exhibitor`, `attendee`

---

## Users

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `GET` | `/users` | admin | none | List all users (admin only) |
| `GET` | `/users/exhibitors` | public | `{ limit? }` | List exhibitors with pagination |
| `GET` | `/users/:id` | public | none | Get public user profile |
| `PATCH` | `/users/:id/role` | admin | `{ role }` | Update user role (admin only) |
| `PATCH` | `/me` | Bearer | profile fields | Update current user profile |

**Profile fields** (PATCH `/me`): `name, phone, title, bio, avatar, interests[], company{name,website,category,description,logo,products[]}`

---

## Expos

| Method | Endpoint | Auth | Params | Description |
|---|---|---|---|---|
| `GET` | `/expos` | optional | `{ limit, page, status, q }` | List expos (query: status=published/live, search) |
| `GET` | `/expos/mine` | Bearer | none | Expos organized by current user |
| `POST` | `/expos` | admin/organizer | expo creation payload | Create expo |
| `GET` | `/expos/:idOrSlug` | optional | none | Get expo detail + stats + myApplication + myRegistration |
| `PATCH` | `/expos/:id/status` | admin/organizer | `{ status }` | Update expo status |
| `PATCH` | `/expos/:id` | admin/organizer | update payload | Update expo |
| `DELETE` | `/expos/:id` | admin/organizer | none | Delete expo |

**Expo stats** (in `data.stats`):
`booths, allocatedBooths, availableBooths, pendingApplications, registrations, sessions, sessionRegistrations`

**Expo detail** `data.expo`: `{ title, slug, startDate, endDate, status, venue, organizer, ... }`

---

## Booths

| Method | Endpoint | Auth | Params | Description |
|---|---|---|---|---|
| `GET` | `/booths/me` | Bearer (exhibitor) | none | My booths across expos |
| `GET` | `/booths/expo/:expoId` | optional | none | Booths for an expo |
| `POST` | `/booths/expo/:expoId` | admin/organizer | booth creation payload | Create booths for an expo |
| `PATCH` | `/booths/:id` | admin/organizer | update payload | Update booth |
| `DELETE` | `/booths/:id` | admin/organizer | none | Delete booth |
| `POST` | `/booths/:id/reserve` | exhibitor | none | Reserve booth (needs approved application) |
| `POST` | `/booths/:id/release` | exhibitor | none | Release booth hold |
| `PUT` | `/booths/:id/details` | exhibitor | `{ description, products[], staff[] }` | Update booth details |

**My booths** (`/booths/me`): `data.booths` each with `expo{title, slug, startDate, endDate, status}` but **not** `exhibitor`.

---

## Applications

| Method | Endpoint | Auth | Body/Params | Description |
|---|---|---|---|---|
| `POST` | `/applications` | exhibitor | `{ expo, companyName, contactName, contactEmail, category, description, products[], documents[], boothPreference, requestedBooth }` | Create application |
| `GET` | `/applications/mine` | exhibitor | none | List my applications |
| `GET` | `/applications` | admin/organizer | `{ page, limit, status, expo, q }` | List all applications |
| `PATCH` | `/applications/:id/review` | admin/organizer | `{ status, reviewNote }` | Review/approach/reject |
| `PATCH` | `/applications/:id/withdraw` | exhibitor | **no body** | Withdraw application (approved cannot be withdrawn) |

**Application payload:** `expo` must be a real Mongo ObjectId. `boothPreference:{size,hall}`. `requestedBooth: ObjectId|null`.

**Status flow:** `pending` → `approved` (booth allocated) → exhibitor can reserve. `rejected` is terminal.

---

## Sessions

| Method | Endpoint | Auth | Params | Description |
|---|---|---|---|---|
| `GET` | `/sessions/agenda/me` | Bearer | none | Tickets + registered sessions + bookmarks |
| `GET` | `/sessions/expo/:expoId` | optional | none | Sessions for an expo (with tracks) |
| `POST` | `/sessions` | admin/organizer | session creation payload | Create session |
| `PATCH` | `/sessions/:id` | admin/organizer | update payload | Update session |
| `DELETE` | `/sessions/:id` | admin/organizer | none | Delete session |
| `POST` | `/sessions/:id/register` | attendee | none | Register for session |
| `DELETE` | `/sessions/:id/register` | attendee | none | Unregister from session |
| `POST` | `/sessions/:id/bookmark` | attendee | none | Bookmark session |
| (implicit) | `/sessions/:id/bookmark` toggle | attendee | none | Toggle bookmark |

**Agenda me** `data.{ tickets, sessions, bookmarks }` — each is an array.

---

## Registrations (Tickets)

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/registrations` | attendee | `{ expo, ticketType? }` | Register ticket for expo |
| `GET` | `/registrations/mine` | Bearer | none | List my tickets |
| `GET` | `/registrations/expo/:expoId` | admin/organizer | `{ page, limit }` | List tickets for expo |
| `DELETE` | `/registrations/:id` | attendee | none | Cancel ticket (hard delete) |

**Rules:** Only `published`/`live` expos accept registration. Duplicate ticket → 409.

---

## Conversations

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `GET` | `/conversations` | Bearer | none | List conversations with partner + unread |
| `POST` | `/conversations` | Bearer | `{ participantId, subject, message }` | Start a new conversation |
| `GET` | `/conversations/:id` | Bearer | none | Get conversation + messages |
| `POST` | `/conversations/:id/messages` | Bearer | `{ text }` | Send a message |

**Each conversation** has `partner` (the other user) and `unread` count.

**Message** shape: `{ _id, text, sender, createdAt }`

---

## Notifications

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/notifications` | Bearer | `{ items, pagination, unread }` |
| `GET` | `/notifications/unread-count` | Bearer | `{ count }` |
| `PATCH` | `/notifications/read-all` | Bearer | none |
| `DELETE` | `/notifications` | Bearer | none (clear all) |
| `PATCH` | `/notifications/:id/read` | Bearer | none (mark single) |

---

## Feedback

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/feedback` | Bearer | `{ category, subject, message, rating? }` | Create feedback |
| `GET` | `/feedback/mine` | Bearer | none | User's feedback |
| `GET` | `/feedback` | admin/organizer | `{ items, pagination, openCount }` | All feedback |
| `PATCH` | `/feedback/:id` | admin/organizer | `{ status }` | Update feedback status |

**Categories:** `general`, `feature`, `bug`, `usability`, `other`

**Feedback status:** `open`, `in-progress`, `resolved`

---

## Analytics

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/analytics/overview` | admin/organizer | `{ data.totals: {...} }` |
| `GET` | `/analytics/expos/:expoId` | admin/organizer | Expo-specific analytics |

**Overview totals keys:**
`users, attendees, exhibitors, organizers, admins, expos, liveExpos, upcomingExpos, registrations, sessions, booths, allocatedBooths, availableBooths, pendingBooths, occupancyRate, pendingApplications, approvedApplications, rejectedApplications, boothRevenue, avgBoothViews`

> ⚠️ Note: There is **no** `totals.applications` key.

---

## Uploads

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| `POST` | `/uploads` | Bearer | `multipart/form-data` with field `file` | Upload file (logo, cover, document) |

**Response:** `{ data: { url: /uploads/<filename> } }`

---

## Role Guards

All protected routes use JWT Bearer token from `Authorization: Bearer <token>`. Role-based access:

- `allowRoles('admin')` — admin only
- `allowRoles('admin', 'organizer')` — admin or organizer
- `allowRoles('exhibitor')` — exhibitor only
- `allowRoles('attendee')` — attendee only
- `optionalAuth` — no error if missing token, `req.user` may be null

---

## Socket.IO Events (Realtime)

Events are emitted via Socket.IO. Clients connect with auth token: `io(server, { auth: { token } })`.

| Event | Room | Description |
|---|---|---|
| `notification:new` | `user:<id>` | New notification for user |
| `message:new` | `conversation:<id>` | New message in conversation |
| `conversation:updated` | `conversation:<id>` | Conversation partner/last message changed |
| `booth:updated` | `expo:<id>` | Booth status/assignment changed |
| `schedule:updated` | `expo:<id>` | Session/bookmark change |
| `application:updated` | `expo:<id>` | Application status changed |
| `expo:updated` | `expo:<id>` | Expo detail/status change |
| `expo:deleted` | `expo:<id>` | Expo removed |
| `typing` | `conversation:<id>()` | User is typing (broadcast to conversation room) |

**Rooms:**
- `user:<id>` — receives user-specific notifications
- `expo:<id>` — receives expo-specific broadcasts
- `conversation:<id>` — receives conversation-specific messages/typing

---

## Error Handling

All errors return `{ success: false, message: "..." }` with appropriate HTTP status codes:

- `400` — Bad request (validation, missing fields)
- `401` — Unauthorized (missing/invalid token)
- `403` — Forbidden (wrong role/ownership)
- `404` — Not found
- `409` — Conflict (duplicate ticket, booth held)
- `429` — Too many requests (rate limit)

Global error middleware normalizes all errors to this format.

---