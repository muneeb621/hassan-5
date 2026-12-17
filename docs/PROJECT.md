# EventSphere — Project Source of Truth

> Single source of truth for scope, architecture decisions, phases, and demo credentials.
> Last updated: 2026-12-09

---

## 1. Vision

**EventSphere Management** is a modern expo & trade-show platform that replaces manual
registration, disconnected spreadsheets and fragmented communication with one real-time
workspace for organizers, exhibitors and attendees.

The product is judged on two axes:

1. **Requirement coverage** — every functional requirement in `req.md` is implemented.
2. **Perceived quality** — the UI must feel like a premium 2026 SaaS product, not a
   student CRUD app: dark aurora theme, glassmorphism, motion, consistent design tokens,
   responsive layouts, real-time feedback, empty states, loading states and accessibility.

---

## 2. Personas & Primary Flows

| Persona | Role value | Primary jobs |
| --- | --- | --- |
| Platform Admin / Organizer | `admin`, `organizer` | Create expos, design floor plans, review exhibitor applications, assign booths, build schedules, monitor analytics, talk to exhibitors, triage feedback |
| Exhibitor | `exhibitor` | Maintain company profile, apply to expos with documents, pick a booth on the floor plan, manage booth details/staff, message organizers & neighbours, track application status |
| Attendee | `attendee` | Discover expos & exhibitors, register for expos, sessions and workshops, bookmark sessions, get reminders, message exhibitors, manage agenda/tickets |

---

## 3. Requirement Traceability

Every row points to the implementation that satisfies it.

### 3.1 Authentication
- [x] Register / login for all roles — `client/src/pages/auth/*`, `server/src/controllers/auth.controller.js`
- [x] Role selection at registration (`attendee` default, `exhibitor`, `organizer`; `admin` provisioned)
- [x] Forgot / reset password with single-use expiring token (email delivery stubbed to dev log / response)
- [x] bcrypt password hashing (cost 12), JWT auth, no password leakage (`select:false` + `toJSON`)
- [x] Account status (`active`/`suspended`), rate-limited auth endpoints

### 3.2 Admin / Organizer
- [x] Expo CRUD with title, dates, venue, theme, description, capacity, cover, categories
- [x] Floor-plan booth designer: grid positions, sizes, halls, prices, availability (create/edit/delete booths)
- [x] Exhibitor applications inbox with approve / reject + review notes
- [x] Booth assignment on approval + reservations, conflict protection
- [x] Schedule CRUD: tracks, time slots, speakers, topics, halls, capacity
- [x] Analytics: registrations over time, booth occupancy, session popularity, top exhibitors, status mix, revenue estimate
- [x] User directory + role visibility (admin only)
- [x] Feedback / support inbox with status workflow

### 3.3 Exhibitor Portal
- [x] Apply to an expo: company details, products/services, website, documents (file upload), booth preference
- [x] Profile management incl. logo upload, description, contacts
- [x] Interactive floor plan: view availability, select a booth, reserve via application
- [x] Booth management: showcased products, staff list, booth views tracked for analytics
- [x] Messaging with organizers and neighbouring exhibitors (real-time)
- [x] Application status timeline + notifications

### 3.4 Attendee
- [x] Expo directory with search / theme / date filters
- [x] Expo detail: schedule, exhibitor list, interactive floor plan
- [x] Register for expos (digital ticket with reference code)
- [x] Register for sessions/workshops; bookmark sessions; reminders (notifications)
- [x] Exhibitor directory search/filter by category, product, keyword
- [x] Exhibitor profile + booth location on floor plan; start a chat
- [x] Personal agenda: tickets, registered sessions, bookmarks

### 3.5 General
- [x] Real-time updates (Socket.IO): booth status, schedule changes, applications, messages, notifications
- [x] Feedback & support submission for every role
- [x] Notification center with unread badge
- [x] Global search entry point, command-style quick navigation

### 3.6 Non-functional coverage
- Performance: lean queries, indexes, pagination, gzip (`compression`), code-split-friendly routes
- Security: helmet, CORS allow-list, rate limiting, zod validation, sanitised inputs, role guards, ownership checks
- Privacy: minimal data, user-controlled profile fields, consent flag at registration
- Reliability: Atlas → local Mongo → in-memory Mongo fallback chain, health endpoint, graceful shutdown, seed idempotency
- Usability/Accessibility: keyboard-focusable controls, aria labels, reduced-motion support, responsive down to 360px, contrast-checked palette
- Compatibility: evergreen Chrome/Firefox/Safari/Edge, Vite build targets
- Scalability: stateless JWT API, Mongo indexes, socket rooms, pagination
- Monitoring: morgan request logs + structured error logs + `/api/health`
- Testing: API smoke tests (`node:test` + supertest) and UI build verification
- Documentation: `docs/PROJECT.md`, `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/SETUP.md`, README

**Out of scope for the demo (documented, not pretended):** real email/SMS delivery, payment
gateway, video streaming, native push notifications, horizontal autoscaling config.

---

## 4. Experience Principles

- **Aurora dark theme** — deep space background (`#05060f`), radial violet/cyan glows, subtle grid.
- **Glass surfaces** — `bg-white/5`, 1px `white/10` borders, 24px blur, soft inner highlight.
- **Motion with intent** — Framer Motion page fades, stagger reveals, hover lift, no distracting loops.
- **Type scale** — Space Grotesk (display) + Inter (body); tight tracking on headings.
- **Every state designed** — skeletons, empty states, inline errors, optimistic toasts, 404.
- **Mobile first parity** — collapsible sidebar, stacked cards, scrollable tabs, touch-friendly targets.

Design tokens live in `client/tailwind.config.js` + `client/src/index.css`.

---

## 5. Technical Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18 (JavaScript, no TypeScript), Vite, React Router 6, Tailwind CSS 3, Framer Motion, Recharts, Lucide, Axios, Socket.IO client, react-hot-toast |
| Backend | Node.js, Express 4 (MVC), Mongoose 8, JWT, bcryptjs, zod, Multer, Socket.IO, Helmet, rate limits, morgan |
| Database | MongoDB Atlas (primary via `MONGODB_URI`), local `mongodb://127.0.0.1:27017/eventsphere` fallback, optional `mongodb-memory-server` last resort |
| Media | Local disk uploads served from `/uploads` (logo, cover, documents) |

---

## 6. Backend Architecture (MVC)

```
server/src/
  routes/        -> URL contracts + auth/role guards (thin)
  controllers/   -> use-case orchestration, HTTP shaping
  models/        -> Mongoose schemas, indexes, domain helpers
  services/      -> notifications + socket delivery helpers
  middleware/    -> auth, validation, uploads, errors
  sockets/       -> Socket.IO bootstrap and rooms
  config/        -> env + resilient database connection
  seed/          -> rich demo dataset (idempotent)
```

Rules: controllers never touch `req.app.get('io')` directly — they call `notify()` /
`broadcast()` from `services/realtime.service.js`. Validation with zod happens before
controllers. All errors funnel to one handler with consistent `{ success, message }`.

---

## 7. Data Model (summary)

- **User** — identity, role, avatar, company sub-document, interests, saved sessions
- **Expo** — event metadata, venue, status, banner, highlights, organizer, views
- **Booth** — expo, code, hall, size, price, plan position `{x,y,w,h}`, status, exhibitor, views, staff/products
- **Application** — exhibitor ↔ expo, company snapshot, documents, requested booth, status + review
- **Session** — expo, speaker, track, time window, hall, capacity, registrations, bookmarks
- **EventRegistration** — attendee ticket per expo (unique pair) + reference code
- **SessionRegistration** — attendee per session (unique pair)
- **Conversation / Message** — participant pair, last message, read receipts
- **Notification** — per-user feed, type, deep link, read flag
- **Feedback** — category, message, rating, status

Full field details: `docs/API.md` and `server/src/models/*`.

---

## 8. Delivery Phases

| Phase | Scope | Status |
| --- | --- | --- |
| 0 | Requirements analysis, plan, design system, scaffolding | ✅ done |
| 1 | Data models, DB fallback, auth, seed data, realtime core | ✅ done |
| 2 | Expo / booth / application / schedule / registration APIs | ✅ done |
| 3 | Messaging, notifications, feedback, analytics APIs | ✅ done |
| 4 | Public site: landing, expo discovery, detail, exhibitors, auth screens | ✅ done |
| 5 | Dashboards: organizer studio, exhibitor portal, attendee agenda, chat | ✅ done |
| 6 | Polish: motion, responsive, empty states, accessibility, docs | ✅ done |
| 7 | Smoke tests, production build, run-through, demo script | ✅ done |

---

## 9. Demo Accounts (seeded)

| Role | Email | Password |
| --- | --- | --- |
| Admin / Organizer | `admin@eventsphere.io` | `Admin@123` |
| Organizer | `organizer@eventsphere.io` | `Organizer@123` |
| Exhibitor (Nova Robotics) | `exhibitor@eventsphere.io` | `Exhibitor@123` |
| Attendee | `attendee@eventsphere.io` | `Attendee@123` |

Seed data includes 3 expos, 60+ booths, 10 exhibitor companies, schedules, session
registrations, conversations, notifications and feedback. Seed runs automatically only
when the database is empty.

---

## 10. Demo Script (for the video)

1. Landing page → open **Nova Future Expo**, browse schedule & floor plan.
2. Register a new attendee → ticket appears in **My Agenda**, register for a session.
3. Message an exhibitor from their profile → organizer replies in real time (second browser).
4. Login as exhibitor → apply to expo, select a booth, upload a document, track status.
5. Login as admin → approve application (booth flips to allocated live), edit schedule, add booth.
6. Open **Analytics** → charts, occupancy, top sessions; resolve a feedback item.
