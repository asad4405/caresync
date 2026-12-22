# CareSync Server — Express & MongoDB API

Modular REST API backend for **CareSync — Next-Gen Telehealth & Specialist Care Booking Platform**, powered by Node.js, Express 5, TypeScript, MongoDB Atlas, BetterAuth JWKS/JWT verification (`jose`), Stripe Checkout, and Google Gemini (`@google/genai`).

---

## Live Links & Repository

- **Live Backend API:** https://caresync-webserver.vercel.app
- **Live Client App:** https://caresync-client-web.vercel.app
- **GitHub Repository (`caresync-server`):** https://github.com/asad4405/caresync/tree/main/caresync-server

---

## Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@caresync.com` | `Admin@1234` |
| **Doctor / Operator** | `operator@caresync.com` | `Operator@1234` |
| **Patient** | `patient@caresync.com` | `Patient@1234` |

---

## Key Features & Technical Highlights

- **MongoDB Aggregation Analytics (`GET /api/v1/analytics/operator`)**: Uses `$match`, `$group`, and `$project` pipelines for doctor revenue, completed visits, average ratings, and monthly volume.
- **Slot Collision & Double-Booking Prevention**: Prevents overlapping time ranges on slot creation/updates and blocks concurrent or `Confirmed` double-bookings (`409 Conflict`).
- **Role-Based JWT/JWKS Middleware**: Validates BetterAuth EdDSA/JWKS and HS256 bearer tokens (`401 Unauthorized`, `403 Forbidden`) across `/patient`, `/operator`, `/profile`, and `/admin` routes.
- **Compound Search, Filtering & Pagination (`GET /api/v1/doctors`)**: Supports keyword search, department/specialty, location/city, min/max consultation fee, sorting, and `.skip()` / `.limit()` pagination.
- **Stripe Sandbox Payments (`/api/v1/payments/*`)**: Creates Checkout sessions, verifies `paid` status, records transactions in MongoDB, and confirms appointments atomically.
- **Gemini AI Triage (`/api/v1/ai/triage`)**: Analyzes patient symptoms via `@google/genai` and returns recommended departments, urgency level, red flags, and matching active doctors from MongoDB.
- **Serverless Vercel Ready**: Cached MongoDB connection pool and Express serverless handler (`api/index.ts` + `vercel.json`).

---

## Core API Endpoints (`/api/v1`)

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /health` |
| **Web (Public / Wishlist)** | `GET /doctors`, `GET /doctors/:id`, `GET /doctors/saved`, `POST /doctors/:id/save` |
| **AI Assistant** | `POST /ai/triage` |
| **Patient** | `POST /appointments`, `GET /appointments/my`, `PATCH /appointments/:id/cancel`, `POST /appointments/:id/review`, `POST /payments/checkout`, `POST /payments/verify`, `POST /payments/fail`, `GET /payments/my` |
| **Operator** | `GET/POST /operator/slots`, `PATCH/DELETE /operator/slots/:slotId`, `GET /operator/appointments`, `PATCH /operator/appointments/:id`, `GET /operator/analytics`, `GET /analytics/operator` |
| **Profile (Shared)** | `GET /profile`, `PATCH /profile` |
| **Admin** | `GET /admin/operators`, `PATCH /admin/operators/:id/verify`, `PATCH /admin/users/:id/role`, `GET /admin/transactions`, `GET /admin/analytics`, `GET/POST/DELETE /admin/departments`, `GET /admin/appointments` |

---

## Local Setup

```bash
cd caresync-server
npm install
```

Create `caresync-server/.env`:
```env
PORT=5000
MONGODB_URL=your_mongodb_atlas_connection_string
CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Run locally or verify build:
```bash
npm run dev
npm run typecheck
npm run build
```
