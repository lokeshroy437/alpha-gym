# Alpha Gym — Web + Mobile-ready Gym Management MVP

A responsive React/Vite app designed for desktop, tablet and mobile browsers, with optional Supabase online database connectivity.

## Included
- Hindi / English toggle
- Dashboard: member counts, attendance, recorded income, expenses and balance
- Member registration, edit, delete, search, plan and membership validity
- Daily attendance check-in (one check-in per member per date)
- Payment ledger (Cash, UPI, Card, Bank Transfer)
- Membership plans (Monthly, Quarterly, Half Yearly, Yearly)
- Expense register and basic financial reports
- CSV member export
- Supabase schema for cloud storage

## Run locally
1. Install Node.js 20 or newer.
2. Extract the ZIP and open this folder in a terminal.
3. Run `npm install`
4. Copy `.env.example` to `.env` and fill Supabase values (steps below), or leave it blank to try demo mode.
5. Run `npm run dev` and open the local URL printed by Vite.
6. Run `npm run build` to create the deployable `dist` folder.

## Connect online database (Supabase)
1. Create a project at https://supabase.com/
2. In Supabase → SQL Editor, run `supabase/schema.sql`.
3. Open Project Settings → API and copy Project URL and anon/public key.
4. Put them in `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Restart `npm run dev`.

## Deploy
Deploy the project to Vercel, Netlify or another static hosting provider. Add the same two `VITE_SUPABASE_*` environment variables in hosting settings and deploy.

## Production security — must do before real member data
This starter schema contains permissive demo RLS policies so a first-time setup can be tested quickly. They allow public database access and are NOT safe for a live gym. Before production:
- Enable Supabase Auth (owner/staff login).
- Remove all policies named `demo ...`.
- Add row-level security policies restricting every row to the authenticated gym account.
- Add gym_id to every table and enforce tenant isolation.
- Keep only the anon key in browser code. Never put service_role credentials in `.env` or frontend code.
- Add backups, privacy notice, staff permissions and audit logs.

## Important scope notes
This is a functional starter/MVP, not a finished commercial SaaS deployment. It currently has no login, QR scanning, automated WhatsApp/SMS reminders, photo upload, trainer payroll or automated recurring billing. These require secure authentication, storage buckets and third-party provider credentials. Demo mode data is held in browser memory and resets on refresh. With Supabase configured, the included member, attendance, payment and expense records are stored online.
