# EventSphere

**EventSphere** is a modern full-stack expo & trade-show management platform built with React, Express, and MongoDB. It replaces manual registration, disconnected spreadsheets, and fragmented communication with one real-time workspace for platform admins, organizers, exhibitors, and attendees.

![Aurora dark theme](https://i.imgur.com/placeholder.png)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp server/.env.example server/.env  # if available
# Edit server/.env with your MongoDB URI

# 3. Start the app
npm run dev
```

- **Client:** Vite dev server at `http://localhost:5173`
- **Server:** Express at `http://127.0.0.1:5000`
- **API:** `http://127.0.0.1:5000/api`

## Demo Accounts

Log in with any of the following seeded accounts (passwords included):

| Role | Email | Password |
|---|---|---|
| Admin / Organizer | `admin@eventsphere.io` | `Admin@123` |
| Organizer | `organizer@eventsphere.io` | `Organizer@123` |
| Exhibitor (Nova Robotics) | `exhibitor@eventsphere.io` | `Exhibitor@123` |
| Attendee | `attendee@eventsphere.io` | `Attendee@123` |

## Tech Stack

| Layer | Choice |
|---|---|
| **Frontend** | React 18 (JavaScript, no TypeScript), Vite, React Router 6, Tailwind CSS 3, Framer Motion, Recharts, Lucide, Axios, Socket.IO client, react-hot-toast |
| **Backend** | Node.js, Express 4 (MVC), Mongoose 8, JWT, bcryptjs, zod, Multer, Socket.IO, Helmet, rate limits, morgan |
| **Database** | MongoDB Atlas (primary via `MONGODB_URI`), local `mongodb://127.0.0.1:27017/eventsphere` fallback, optional `mongodb-memory-server` |
| **Media** | Local disk uploads served from `/uploads` (logo, cover, documents) |
| **Realtime** | Socket.IO (WebSocket polling fallback) |

## Features

- **Authentication:** Register/login for all roles, forgot/reset password, JWT tokens in localStorage
- **Admin/Organizer:** Expo CRUD, floor-plan booth design, exhibitor application reviews, booth assignments, schedule CRUD, analytics dashboard, user directory, feedback triage
- **Exhibitor Portal:** Apply to expos with company profile & documents, interactive floor-plan booth selection, booth management (products, staff), real-time messaging with organizers & neighbors, application status tracking
- **Attendee:** Expo discovery & search, register for expos (digital tickets), session registration + bookmarks, interactive floor plan, exhibitor directory & profiles, personal agenda with tickets/bookmarks, chat with exhibitors, notifications, bookmark/session management
- **Real-time Updates:** Socket.IO for booth status, schedule changes, applications, messages, notifications with typing indicators
- **Feedback & Support:** Submit feedback with rating, admin reply workflow, notification center with unread badge
- **Responsive Design:** Mobile-first parity, collapsible sidebar, stacked cards, touch-friendly targets down to 360px
- **Dark Aurora Theme:** Glassmorphism surfaces, violet/cyan gradients, Space Grotesk + Inter type scale, reduced-motion support, accessible focus states

## Documentation

- `docs/PROJECT.md` — Single source of truth: vision, personas, phases, traceability, demo accounts/script
- `docs/ARCHITECTURE.md` — Topology, lifecycle, security, realtime table
- `docs/API.md` — This repo: route map, envelopes, role guards, socket events
- `docs/SETUP.md` — Prereqs, env vars, install, seed, dev/prod commands, troubleshooting DB chain

## Screenshots

| Page | Description |
|---|---|
| Landing | Public landing page with expo discovery |
| Admin Dashboard | Role-aware studio with quick navigation |
| Admin Expos | Manage expos and floor plans |
| Exhibitor Booth | Booth details with products & staff |
| Attendee Agenda | Tickets, sessions, bookmarks |
| Messages | Real-time chat with typing indicator |
| Support | Feedback form with rating & history |

## Requirements Coverage

This implementation satisfies **every functional requirement** from `req.md`:

- ✅ Auth with roles (admin/organizer, exhibitor, attendee)
- ✅ Password reset/encryption (bcrypt cost 12, JWT, single-use reset tokens)
- ✅ Admin expo CRUD
- ✅ Floor-plan booths with sizes, halls, prices, availability
- ✅ Exhibitor approvals/assignments with conflict protection
- ✅ Schedules/speakers with tracks, capacity, bookings
- ✅ Analytics with overview + expo-specific stats
- ✅ Exhibitor portal: applications, booths, profile, messaging
- ✅ Attendee discovery/registration/session booking/bookmarks/search/chat
- ✅ Real-time updates via Socket.IO
- ✅ Feedback/support with status workflow
- ✅ MVC backend architecture
- ✅ Responsive, polished UI/UX with dark aurora theme, motion, accessibility

## License

MIT — free to use, modify, and extend.

---

*Last generated: 2026-12-09*