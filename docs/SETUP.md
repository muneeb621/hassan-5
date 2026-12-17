# EventSphere — Setup & Getting Started

## Prerequisites

- **Node.js** >= 18 (v20 recommended)
- **MongoDB**: Either MongoDB Atlas (cloud) or local MongoDB running on `127.0.0.1:27017`
- **Git** (optional, for version control)

## Environment Variables

Create a `.env` file in the `server/` directory with the following variables:

```
# Server
PORT=5000
NODE_ENV=development

# MongoDB — resilient connection chain (priority order)
MONGODB_URI=mongodb+srv://<atlas-user>:<atlas-pw>@cluster0.xxx.mongodb.net/eventsphere_expo
LOCAL_MONGODB_URI=mongodb://127.0.0.1:27017/eventsphere

# JWT
JWT_SECRET=eventsphere-insecure-dev-secret
JWT_EXPIRES_IN=7d

# Client
CLIENT_URL=http://localhost:5173

# Optional: rate limiter window (ms)
RATE_WINDOW_MS=900000
RATE_MAX=1000
```

**Database connection logic** (in `server/src/config/env.js`):

1. If `MONGODB_URI` is set → connect to MongoDB Atlas (primary)
2. Else if `LOCAL_MONGODB_URI` is set → connect to local MongoDB at `127.0.0.1:27017/eventsphere`
3. Fallback → `mongodb-memory-server` for testing only

**Important:** The local DB name is `eventsphere_expo` (not `eventsphere`), because the local `eventsphere` DB already contained another project's test data (13 users). Do not use `eventsphere` for this project.

## Installation

```bash
# 1. Clone the repo
git clone <repository-url>
cd Event

# 2. Install server dependencies
cd server
npm install

# 3. Install client dependencies
cd ../client
npm install

# 4. Create .env in server/
#    (see Environment Variables section above)
```

## Development

### Server (port 5000)

```bash
cd server
npm run dev   # runs: node src/server.js
```

The server connects to MongoDB, seeds demo data if the `users` collection is empty, and starts listening.

### Client (port 5173)

```bash
cd client
npm run dev   # Vite dev server
```

Vite proxies API routes:

- `GET/POST /api/*` → `http://127.0.0.1:5000/api`
- `GET/POST /uploads/*` → local uploads folder
- `GET/POST /socket.io*` → Socket.IO server

### Running both concurrently

Use the root `npm` script (or your preferred task runner):

```bash
# From the root Event directory
npm run dev
```

Or use `concurrently`:
```bash
npx concurrently "cd server && npm run dev" "cd client && npm run dev"
```

## Seed Data

Seed runs **only when** the `users` collection is empty. To re-seed from scratch:

```bash
# Drop the DB and re-seed
# (use with caution — deletes all data)
cd server
node -e "
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/eventsphere_expo');
const cols = ['users','expos','booths','eventregistrations','sessionregistrations','applications','feedbacks','conversations','notifications','messages','sessionregistrations'];
for (const c of cols) mongoose.connection.collection(c).drop();
mongoose.disconnect();
"
cd server && node src/seed/run.js
```

Seed data includes:
- **27 users**: 1 admin/organizer, 1 organizer, 1 primary exhibitor (Nova Robotics), 9 other exhibitors, 15 attendees
- **4 expos**: Nova Future Expo 2027, Climate Tech Week, Design Systems Summit, Mobility Futures 2027
- **152 booths** across expos with statuses: allocated, pending, available, blocked
- **19 sessions** across tracks (Keynote, Robotics, Design, Mobility)
- Demo accounts and credentials documented in `docs/PROJECT.md`

## Available npm Scripts

### Server (`cd server`)

| Script | Description |
|---|---|
| `npm run seed` | Seed demo data (idempotent, runs only if users collection empty) |
| `npm run dev` | Start server in development mode |
| `npm run build` | (not typically used — server is Node source) |
| `npm start` | Start production server |

### Client (`cd client`)

| Script | Description |
|---|---|
| `npm run dev` | Vite dev server (port 5173) |
| `npm run build` | Production build → `client/dist/` |
| `npm run lint` | Lint JS/JSX files |

### Root (`cd Event`)

| Script | Description |
|---|---|
| `npm run dev` | Run server + client concurrently |
| `npm run build` | Build client only |
| `npm run seed` | Seed the database |

## Troubleshooting DB Connection

| Symptom | Cause | Fix |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | Local MongoDB not running | Start MongoDB service |
| `Authentication failed` | Atlas `MONGODB_URI` wrong credentials | Check Atlas user password |
| `ECONNREFUSED` on Atlas | IP whitelist blocks connection | Add `127.0.0.1` to Atlas IP whitelist |
| Seed doesn't run | `users` collection already has data | Drop users collection or use a fresh DB |
| `GET /api/health` returns 500 | DB connection error | Check `MONGODB_URI` / local MongoDB |
| Frontend can't reach API | Vite proxy not configured | Ensure `BASE_URL` or Vite env vars point to `http://127.0.0.1:5000` |

## Health Check

The API exposes a health endpoint:

```
GET /api/health
```

Returns `{ success: true, data: { mongodb: 'connected', uptime: ... } }` when the DB is connected and the server is running.

---