# CareSync Client — Next.js Frontend

Frontend web application for **CareSync — Next-Gen Telehealth & Specialist Care Booking Platform**, built with Next.js App Router, TypeScript, Tailwind CSS v4, ShadCN UI, and BetterAuth.

---

## Live Links & Repository

- **Live Client URL:** https://caresync-client-web.vercel.app
- **Live Backend API:** https://caresync-webserver.vercel.app
- **GitHub Repository (`caresync-client`):** https://github.com/asad4405/caresync/tree/main/caresync-client

---

## Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@caresync.com` | `Admin@1234` |
| **Doctor / Operator** | `operator@caresync.com` | `Operator@1234` |
| **Patient** | `patient@caresync.com` | `Patient@1234` |

*(Patients can also sign in or register directly via **Continue with Google**.)*

---

## Key Features

- **Home & Public Pages**: Animated hero search banner with live top specialists, interactive Browse by Department cards, dynamic MongoDB Featured Specialists, 4-step workflow, testimonial slider, `/about`, `/contact`, `/doctors`, `/doctors/[id]`, and `/ai-assistant`.
- **Authentication & Role Protection**: BetterAuth email/password + Google OAuth (restricted to `Patient` signup), strong password validation, persistent theme toggle, and route protection across `/dashboard/patient/*`, `/dashboard/operator/*`, and `/dashboard/admin/*`.
- **Patient Workspace (`/dashboard/patient`)**:
  - View and cancel pending appointments, pay via Stripe, rate completed consultations, bookmark favorite specialists (`/dashboard/patient/saved`), and download PDF consultation invoices (`/dashboard/patient/payments`).
- **Operator Workspace (`/dashboard/operator`)**:
  - Create, edit, and delete non-overlapping consultation slots, inspect patient queue with paid-status locking and detail modal, issue digital prescriptions & downloadable notes, and review MongoDB aggregation earnings.
- **Admin Console (`/dashboard/admin`)**:
  - Inspect submitted BMDC medical licenses, approve/suspend/reject specialists, manage user roles, administer medical departments & system bookings, audit Stripe transactions, and view global analytics.
- **AI Health Assistant (`/ai-assistant`)**:
  - Conversational symptom triage with recommended departments, urgency badges, direct specialist booking cards, and medical safety disclaimers.

---

## Local Setup

```bash
cd caresync-client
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

Run locally or verify build:
```bash
npm run dev
npm run lint
npm run build
```
