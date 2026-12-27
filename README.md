# أوتوا حومتنا — Hometna Ottawa

A bilingual (**Arabic RTL** & **English LTR**) community web app for Tunisians in Ottawa, built with **Next.js 15 (App Router)**, **Pure CSS** (CSS Modules + CSS custom properties + logical properties), **Neon Postgres (Drizzle ORM)**, **Better Auth**, and **Vercel Blob**.

## Features
- **Giveaways (`/[lang]/giveaways`)**: Free items shared by community members with search, category, Ottawa area, status filters, photo uploads, WhatsApp/email contact links, and owner status controls (`Available` / `Reserved` / `Completed`).
- **Looking For (`/[lang]/requests`)**: Request board for newcomers, students, and families seeking items.
- **Events (`/[lang]/events`)**: Community meetups, workshops, and family gatherings; signed-in members can publish and manage events.
- **Newcomers Guide (`/[lang]/newcomers`)**: Interactive Arabic/English settlement checklist (SIN, OHIP, banking, transit, winter gear, schools, libraries, 211) with progress saved in the browser.
- **General Info (`/[lang]/info`)**: Embassy of Tunisia in Ottawa, emergency & city numbers (911, 311, 211, 811), local North African/halal spots, and official links.
- **Authentication (`/[lang]/signup` & `/[lang]/login`)**: Pure-CSS forms powered by Better Auth using **name + email + password** stored directly in your Neon Postgres database.
- **My Account (`/[lang]/account`)**: Manage your giveaways, requests, and events.
- **Preview Mode**: If `DATABASE_URL` is not configured yet, the app automatically displays sample bilingual data so you can explore the full UI right away.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

   Required variables for live auth & data:
   - `DATABASE_URL` — Neon Postgres connection string
   - `BETTER_AUTH_SECRET` — Random secret string (`openssl rand -base64 32`)
   - `BETTER_AUTH_URL` — `http://localhost:3000` (local) or your Vercel production URL
   - `NEXT_PUBLIC_APP_URL` — Same URL as `BETTER_AUTH_URL`
   - `BLOB_READ_WRITE_TOKEN` — Optional; enables giveaway photo uploads via Vercel Blob

3. Push the schema to Neon and (optionally) seed sample posts:
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Deploying to Vercel
1. Push this repository to GitHub and import it into **Vercel**.
2. In your Vercel project, go to **Storage** and attach:
   - **Neon Postgres** (adds `DATABASE_URL`)
   - **Vercel Blob** (adds `BLOB_READ_WRITE_TOKEN`)
3. Add environment variables in **Settings → Environment Variables**:
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL` (e.g., `https://your-app.vercel.app`)
   - `NEXT_PUBLIC_APP_URL` (same URL)
4. Run `npm run db:push` once against your Neon `DATABASE_URL` (and optionally `npm run db:seed`).
5. Deploy!

## Admin access

Sign up normally, then confirm the intended account in the correct Neon branch.
Look up its ID in the public schema using the account email.

```sql
SELECT id, email FROM public."user" WHERE email = 'your-address@example.com';
```

Set ADMIN_USER_IDS to the exact ID in .env.local and restart the development
server. For Vercel, use the production account ID in the Production environment
and redeploy. Multiple IDs can be separated by commas. Keep this variable
server-only. Removing an ID and restarting or redeploying revokes access.

Open My Account → Admin dashboard or visit /en/admin or /ar/admin.
The dashboard is read-only. Guests go to login and ordinary users receive 404.
Run role tests with `node --import tsx --test src/lib/roles.test.ts`.
