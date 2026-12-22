# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

CareSync is a full-stack, role-based healthcare booking and telehealth management platform. It connects patients with verified medical specialists and clinics, provides AI-powered preliminary symptom triage via Google Gemini, manages conflict-free consultation slots, and processes instant consultation payments through Stripe.

---

## Live Links & Repository

- **Live Web Client:** https://caresync-client-web.vercel.app
- **Live Backend API:** https://caresync-webserver.vercel.app
- **GitHub Repository:** https://github.com/asad4405/caresync
  - Frontend App: [`caresync-client`](./caresync-client/README.md)
  - Backend API: [`caresync-server`](./caresync-server/README.md)

---

## Test Credentials

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Admin** | `admin@caresync.com` | `Admin@1234` | Full platform verification, department & transaction oversight |
| **Doctor / Operator** | `operator@caresync.com` | `Operator@1234` | Or register as Operator and approve via Admin dashboard |
| **Patient** | `patient@caresync.com` | `Patient@1234` | Or register / sign in with Google OAuth |

---

## Key Features

- **Role-Based Dashboards (Admin, Operator, Patient)** secured with BetterAuth JWT/JWKS middleware (`401`/`403` enforcement).
- **Specialist Directory & Filtering**: Compound multi-field filtering (search, department, location/city, min/max consultation fee), sorting, and MongoDB `.skip()` / `.limit()` pagination.
- **Slot Collision & Double-Booking Prevention**: Prevents overlapping doctor slots and rejects concurrent/confirmed double-bookings (`409 Conflict`).
- **Stripe Checkout & Invoices**: Full Stripe Checkout integration (`/payment/success`, `/payment/fail`, `/payment/cancel`), payment history audit, and downloadable PDF consultation invoices with BMDC registration details.
- **CareSync AI Health Assistant (`/ai-assistant`)**: Powered by `@google/genai` (Gemini API) for preliminary triage, urgency assessment, department matching, live specialist suggestions, and safety disclaimers.
- **Specialist Wishlist & Reviews**: Authenticated patients can bookmark specialists (`/dashboard/patient/saved`) and rate completed consultations.
- **Profile & Media Management**: Role-specific profile updates with ImgBB image uploads for avatars and medical license certificates, plus persistent Dark/Light theme toggle.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, ShadCN UI, Lucide Icons, Sonner |
| **Authentication** | BetterAuth (MongoDB Adapter, JWT/JWKS, Email/Password + Google OAuth) |
| **Backend API** | Node.js, Express 5, TypeScript (Modular Architecture), `jose` |
| **Database** | MongoDB Atlas |
| **Payments** | Stripe Checkout |
| **AI SDK** | Google GenAI SDK (`@google/genai`) |
| **Deployment** | Vercel (Client & Serverless Express API) |

---

## Local Setup Guide

### 1. Clone the repository
```bash
git clone https://github.com/asad4405/caresync.git
cd caresync
```

### 2. Setup & Run Backend (`caresync-server`)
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
Start the server:
```bash
npm run dev
```

### 3. Setup & Run Frontend (`caresync-client`)
```bash
cd ../caresync-client
npm install
```
Create `caresync-client/.env`:
```env
MONGODB_URL=your_mongodb_atlas_connection_string
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```
Start the client:
```bash
npm run dev
```

Open `http://localhost:3000` in your browser.
