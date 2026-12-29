# CityFix — Modules 1–6, 8–12 (11 of 12 built)

Civic issue reporting platform (potholes, garbage, water leakage, street lights, stray animals)
with AI detection, live maps, and a citizen rewards system.

**Module 1** set up the base of the project: folder structure, routing, theme (dark/light),
Navbar, Footer, and three pages (Home, About, Contact).

**Module 2** added authentication: Register, Login, JWT, password encryption (bcrypt),
a protected Dashboard, and logout.

**Module 3** added complaint reporting: a report form (title, description, category, photo,
GPS), photo upload handling, a Complaint model in MongoDB, and a live "Your reports" list
on the Dashboard.

**Module 4** added the live Google Map: status-colored markers, an interactive heatmap,
"Use my location", and a true geospatial "nearby complaints" query against MongoDB.

**Module 5** added complaint tracking: a per-complaint page with a real status timeline
(Submitted → Verified → In Progress → Resolved), backed by a timestamped status history
on each complaint — not just a single current-status field.

**Module 6** added AI complaint detection: the report form sends the photo to Gemini as
soon as it's selected, which suggests a category, severity and responsible department —
pre-filling the form while still letting the person override it.

**Module 8** added Emergency SOS: real `tel:` call buttons for Police/Ambulance/Fire, live
location sharing (native share sheet, WhatsApp, or copy link), and a personal alert log.
It's deliberately public (no login required) and never lets logging or auth block the
actual call.

**Module 9** added the Traffic Dashboard: Google's live traffic layer, turn-by-turn route
planning (Directions Service), and citizen-submitted accident reports that surface on the
map for 24 hours.

**Module 10** added the AQI Dashboard: real temperature, humidity and air-pollutant readings
from OpenWeatherMap, with health advice based on the air quality level.

**Module 11** added Citizen Rewards: a complaint being marked verified now actually pays out
100 points, driving a 5-tier badge system, a downloadable certificate (rendered client-side
on canvas), and a public leaderboard.

**Module 12** adds the Admin Dashboard: analytics with charts (by category, by status, by
department), full complaint management with inline status changes, and user role management
— all gated behind a real `role: "admin"` check, not just a hidden link.
*(Module 7 — Voice Assistant — is the only module still outstanding.)*

## Stack
- **Client:** React (Vite) + Tailwind CSS + React Router + Axios + `@react-google-maps/api` + `recharts`
- **Server:** Node.js + Express + MongoDB (Mongoose, 2dsphere geo index) + JWT + bcrypt + Multer + `@google/generative-ai`

## Folder Structure
```
CityFix/
├── client/                 # React frontend
│   └── src/
│       ├── pages/          # Home, About, Contact, Login, Register, Dashboard, ReportIssue, MapView, ComplaintDetail, SOS, Traffic, AQI, Rewards, Leaderboard, Admin (lazy-loaded)
│       ├── components/     # Navbar, Footer, ProtectedRoute, Icons, StatusTicker
│       ├── context/        # ThemeContext (dark/light), AuthContext (session)
│       ├── hooks/          # useTheme, useAuth
│       ├── constants/      # categories.js (category + status config, shared across pages)
│       ├── services/       # API layer (axios instance, attaches JWT)
│       └── assets/         # images/icons
└── server/                 # Express backend
    ├── routes/              # index.js, auth.routes.js, complaint.routes.js, ai.routes.js, sos.routes.js, traffic.routes.js, aqi.routes.js, leaderboard.routes.js, admin.routes.js
    ├── controllers/         # auth.controller.js, complaint.controller.js, ai.controller.js, sos.controller.js, traffic.controller.js, aqi.controller.js, leaderboard.controller.js, admin.controller.js
    ├── scripts/             # makeAdmin.js (bootstrap the first admin account)
    ├── middleware/          # auth.middleware.js (protect, requireRole), upload.middleware.js + aiUpload.middleware.js (multer)
    ├── models/              # User.js, Complaint.js, SOSAlert.js, AccidentReport.js
    ├── utils/               # generateToken.js, geminiDetect.js, imageValidation.js
    ├── config/              # db.js (MongoDB connection)
    └── uploads/complaints/  # uploaded complaint photos, served at /uploads/complaints/...
```

## Getting Started

### 1. Client
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Runs on **http://localhost:5173**

### 2. Server
```bash
cd server
npm install
cp .env.example .env
# edit .env — set MONGODB_URI and a real JWT_SECRET
npm run dev
```
Runs on **http://localhost:5000**

### Health check
Once the server is running: `GET http://localhost:5000/api/health` → `{ "status": "ok" }`

### Server tests
Run the server's unit tests from the project root with `npm --prefix server test`. The tests use
Node's built-in test runner and do not require a running MongoDB instance.

## Auth API (Module 2)
| Method | Route                | Auth required | Description               |
|--------|-----------------------|:---:|----------------------------|
| POST   | `/api/auth/register`  | No  | Create an account          |
| POST   | `/api/auth/login`     | No  | Log in, receive a JWT      |
| GET    | `/api/auth/profile`   | Yes | Get the logged-in user     |
| POST   | `/api/auth/logout`    | No  | Client discards its token  |

The client stores the JWT in `localStorage` under `cityfix-token` and attaches it to every
request automatically via an axios interceptor (`src/services/api.js`).

## Complaint API (Module 3)
| Method | Route                          | Auth required | Description                          |
|--------|----------------------------------|:---:|----------------------------------------|
| POST   | `/api/complaints`                | Yes | Create a complaint (multipart form: `title`, `description`, `category`, `lat`, `lng`, `image`) |
| GET    | `/api/complaints`                 | No  | List complaints (optional `?category=` / `?status=` filters) — powers the map |
| GET    | `/api/complaints/nearby`          | No  | Complaints within `?radius=` meters of `?lat=&lng=` (default 5000m) — real MongoDB 2dsphere geo query |
| GET    | `/api/complaints/mine`            | Yes | The logged-in user's own complaints |
| GET    | `/api/complaints/:id`             | No  | A single complaint |
| PATCH  | `/api/complaints/:id/status`      | Yes (admin) | Update status — used by Module 12 |

Categories: `pothole`, `garbage`, `water_leakage`, `street_light`, `stray_animal`.
Statuses: `submitted` → `verified` → `in_progress` → `resolved`. Each complaint keeps a
timestamped `statusHistory` array (one entry per stage reached), which powers the tracking
timeline on `/complaints/:id` — not just whatever the current status happens to be.
Uploaded photos are saved to `server/uploads/complaints/` and served at
`http://localhost:5000/uploads/complaints/<filename>`.

## Google Maps setup (Module 4)
The live map at `/map` needs a Google Maps JavaScript API key:

1. Create/select a project in the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/credentials)
2. Enable the **Maps JavaScript API** (the Visualization library used for the heatmap ships as
   part of it — no separate API to enable)
3. Create an API key and restrict it to your domain(s) for production use
4. Add it to `client/.env`:
   ```
   VITE_GOOGLE_MAPS_API_KEY=your_key_here
   ```
5. Restart `npm run dev`

Without a key, `/map` shows setup instructions instead of a broken map — the rest of the app
works fine either way.

## AI detection setup (Module 6)
The report form's AI suggestion needs a Gemini API key:

1. Get a free key from [Google AI Studio](https://aistudio.google.com/apikey)
2. Add it to `server/.env`:
   ```
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-2.0-flash
   ```
3. Restart the server

| Method | Route             | Auth required | Description |
|--------|---------------------|:---:|----------------------------------|
| POST   | `/api/ai/detect`    | Yes | Multipart `image` → `{ category, confidence, severity, department, summary }` |

Without a key, `/api/ai/detect` returns a 503 and the report form silently falls back to
manual category selection — filing a report never depends on AI being configured.

## Emergency SOS (Module 8)
`/sos` is intentionally public — the call buttons and location sharing work without an
account. Logging in adds a personal history of past alerts.

| Method | Route          | Auth required | Description |
|--------|------------------|:---:|--------------------------------|
| POST   | `/api/sos`       | Yes | Log an alert: `{ type, lat, lng }` (`type` is `police`/`ambulance`/`fire`) |
| GET    | `/api/sos/mine`  | Yes | The logged-in user's own alert history |

The emergency numbers in `client/src/constants/emergency.js` (100/101/102/112) are India's
standard numbers — update them if you deploy this elsewhere. **This module calls real phone
numbers and shares real location data — it does not integrate with any actual dispatch
system**, so the UI is explicit that logging an alert isn't the same as it being received
by a responder.

## Traffic Dashboard (Module 9)
`/traffic` is public. Live traffic and route planning come straight from the Google Maps
JavaScript API on the client (no backend calls) — only accident reports touch the server.

| Method | Route                     | Auth required | Description |
|--------|-----------------------------|:---:|--------------------------------|
| GET    | `/api/traffic/accidents`    | No  | Recent reports (`?hours=` window, default 24) |
| POST   | `/api/traffic/accidents`    | Yes | Log a report: `{ description, severity, lat, lng }` |

Accident reports aren't a real-time government feed — there's no public API for that — so
this is citizen-submitted, the same way Module 3's complaints are.

## AQI Dashboard setup (Module 10)
`/aqi` needs a free key from [OpenWeatherMap](https://home.openweathermap.org/api_keys).
Add it to `server/.env`:
```
OPENWEATHER_API_KEY=your_key_here
```

| Method | Route       | Auth required | Description |
|--------|---------------|:---:|--------------------------------|
| GET    | `/api/aqi?lat=&lng=` | No | Temperature, humidity, condition, and AQI + pollutant breakdown |

The key stays server-side (unlike the Maps key, which is designed to be used from the
browser) — the client never sees it. Without a key, `/aqi` shows setup instructions instead
of guessed numbers.

**On the AQI scale:** this uses OpenWeatherMap's own 1–5 index (Good → Very Poor), not the
0–500 scale often quoted for Indian cities — computing that properly needs official EPA
breakpoint tables, and getting it wrong would mean wrong health advice. The raw pollutant
concentrations (PM2.5, PM10, etc.) shown alongside it are direct measurements either way.

## Citizen Rewards (Module 11)
Points aren't a separate system — verifying a complaint via Module 3's
`PATCH /api/complaints/:id/status` now also pays out 100 points to the reporter (once per
complaint, tracked by a `pointsAwarded` flag so re-verifying never double-pays). Badge tiers
are pure thresholds on that points total (100 pts = 1 verified report):

| Points | Badge |
|--------|-------|
| 0      | Newcomer |
| 100    | Bronze — First Fix |
| 500    | Silver — Active Citizen |
| 1,500  | Gold — Community Champion |
| 3,000  | Platinum — City Guardian |

| Method | Route                | Auth required | Description |
|--------|-------------------------|:---:|--------------------------------|
| GET    | `/api/leaderboard`      | No  | Top 20 by points (name + points only, never email) |
| GET    | `/api/leaderboard/me`   | Yes | The logged-in user's own rank |

`/rewards` (protected) shows points, badge progress, and a **Download certificate** button —
rendered entirely client-side on an HTML canvas (`client/src/utils/certificate.js`) and
downloaded as a PNG, so there's no PDF library or server round-trip involved.
`/leaderboard` is public.

## Admin Dashboard (Module 12)

### Bootstrapping your first admin
Registration always creates a `role: "citizen"` account — there's no signup flow for admins
(nor should there be, for an app that lets admins change complaint status). Promote your own
account from the command line after registering normally:
```bash
cd server
npm run make-admin -- you@example.com
```
Once you're an admin, you can promote/demote other users from `/admin` → Users tab, without
touching the database again.

### What's in `/admin`
- **Overview** — total complaints, today's reports, pending vs. resolved, total users, a bar
  chart by category, a pie chart by status, and a department breakdown — all real aggregation
  queries against MongoDB, not mocked numbers.
- **Complaints** — every complaint (not the public 200-item cap), filterable by status/category,
  with an inline dropdown to change status — calls the same `PATCH /api/complaints/:id/status`
  endpoint Module 3 already built, so points still get awarded correctly on verify (Module 11).
- **Users** — every registered user, with a Make/Remove admin toggle. You can't remove your
  own admin access by accident — the backend rejects that specific request.

| Method | Route                        | Description |
|--------|--------------------------------|--------------------------------|
| GET    | `/api/admin/stats`             | Aggregate counts + category/status/department breakdowns |
| GET    | `/api/admin/complaints`        | All complaints (`?status=` / `?category=` filters), with reporter identity |
| GET    | `/api/admin/users`             | All users |
| PATCH  | `/api/admin/users/:id/role`    | Promote/demote a user |

Every route under `/api/admin` requires `role: "admin"` — checked server-side by
`requireRole("admin")`, not just hidden in the UI. The `/admin` page itself is lazy-loaded
(it's the only page using `recharts`), so logged-out visitors and citizens never download
its ~115KB gzipped chunk.

## Project status
11 of the original 12 modules are built. **Module 7 — Voice Assistant** (speech-to-text →
Gemini → auto-filled complaint) is the one still outstanding.

