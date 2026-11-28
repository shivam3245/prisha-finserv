# Prisha Finserv — Full-Stack Fintech Web App & Advisor CRM

A modern full-stack TypeScript web application built for **Prisha Finserv** (*Trust of a Better Life*, Kalyan West / Mumbai), replacing static pages and external Google Forms with interactive financial calculators, validated SQL-backed lead capture, an Advisor Onboarding portal, a JWT-protected CRM dashboard, and live API health monitoring.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express 5, TypeScript, Zod validation, JWT + Bcrypt auth
- **Database:** Dual-engine SQL (`node:sqlite` out-of-the-box locally, PostgreSQL via `pg` when `DATABASE_URL` is configured)
- **Monitoring & Testing:** `/api/health` readiness endpoint, request latency/error ring-buffer logs, and `node:test` API integration suite

## Key Features

1. **Interactive Financial Calculators (`/calculators` & Home):**
   - SIP Wealth Calculator, Loan EMI Calculator, and Term Insurance Cover Estimator
   - Attach calculated scenarios directly to a consultation request
2. **Complete Service & Advisor Pages:**
   - Dedicated pages for Mutual Funds (with FundzBazar onboarding), Life Insurance, Health Insurance, General Insurance, Fixed Deposits & Bonds, and Financial Planning
   - **Become an Advisor (`/become-advisor`)** supporting POSP Advisor and Life Insurance Advisor applications
3. **JWT-Protected Advisor CRM (`/admin`):**
   - SQL-filtered lead pipeline (`New`, `Contacted`, `Qualified`, `Closed`), admin notes, CSV export, and Advisor application review
   - **System Health & Logs tab** displaying database engine/latency, uptime, 4xx/5xx counts, and recent API request logs

## Local Setup

```bash
npm install
copy .env.example .env
# Set unique JWT_SECRET and ADMIN_PASSWORD values in .env before starting.
npm run dev:all
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5050`
- Admin CRM Login: use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values configured in `.env`

## Build & Test

```bash
npm run typecheck
npm run build
npm test
npm start
```
