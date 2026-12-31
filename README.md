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

## Search, maps, messages and notification preferences

Run `notification-preferences.sql` once per Neon branch. Until then, the follow controls stay
hidden and only giveaways and events use the existing publication alerts. Members can
change these defaults in Account → Notifications. An empty selection mutes publication
alerts. Private messages, moderation and announcements remain independent.

Search and map pages are at `/[lang]/search` and `/[lang]/map`. Businesses and service
providers may place a public pin when adding or editing a post. Older posts remain
listed without pins. Leaflet requests tiles from OpenStreetMap. Nearby sorting uses
browser location on request and does not save the user's location to Hometna.

Private chats use server-sent events at `/api/messages/live` with a database check every
three seconds per visible chat or listing and automatic reconnects. Hosts must support
streaming without buffering. Check connection and database usage as traffic grows.

## Visit analytics

Apply `visits-migration.sql` once per Neon branch before deploying visit tracking.
Admin → Overview shows recorded visits since tracking began and compares rolling periods.
Guest and member visits use a random per-visit ID and a server timestamp. Browser activity
extends a visit until 30 minutes of inactivity. Admin routes are excluded. Counts are
estimates because storage restrictions, blockers and automated traffic can affect them.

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
Guests go to login and ordinary users receive a not-found page.

## Deploying admin management

Before deploying this version to an existing database, run the entire
`admin-migration.sql` file in the SQL editor on that branch. Repeat for
each independent database, including production and preview as needed.
The migration adds three default-false flags and a moderation log. Running it
again preserves existing flags. New installations using db:push already
include the new schema. If using initialize-production.sql for an empty
database, follow it with admin-migration.sql.

- Members allows search by name or email and links to each member's listings.
  Suspension revokes sessions and blocks new sign-ins. Existing posts remain
  visible unless hidden separately. Reactivation allows a fresh sign-in.
- Listings supports title and description edits, hiding and restoring posts.
  Hide a listing before permanently deleting it. Removing a listing does
  not delete its uploaded image from Blob storage.
- Feature an available giveaway to prioritize it on the homepage and board.
  Hiding or changing its status clears the featured flag.
- Each successful action records the actor ID, target ID, action and time
  in public.moderation_log. Admin accounts cannot be suspended.

Run tests with `node --import tsx --test src/lib/roles.test.ts src/lib/moderation.test.ts`.

## Profiles, favorites and reports

For existing databases, run community-migration.sql after admin-migration.sql
on each branch before deploying. New databases created with the current
Drizzle schema already have these fields and tables.

Members can edit their display name, optional bio and public photo in My Account.
The server converts photos up to 4 MB and 25 megapixels to 160px WebP thumbnails.
Only the thumbnail is stored in the database.

Use a giveaway or request detail page to save it or report it. Favorites are
private. Hidden posts disappear from favorites until restored. Each member can
report another member's listing once. Admins can hide the listing separately
from resolving or dismissing the report in the Reports tab. Permanent listing
deletion also removes linked favorites and reports. Moderation actions remain
in the audit log.

## Events, announcements and notifications

Before deploying this version, apply engagement-migration.sql on each existing
Neon branch after community-migration.sql. Run it before db:push so the migration
preserves approval for existing events. New databases created using the current
Drizzle schema include these tables and columns.

- New member events wait for review. Organizers can see their status under
  My Account. Admin submissions are approved immediately.
- Admin → Events supports reviewing, editing, cancelling and featuring events.
  The homepage prioritizes featured upcoming events. Admin edit times use the
  device timezone. Published times display in Ottawa time.
- Admin → Announcements publishes both languages for 1 to 90 days. Active
  announcements appear on the homepage and are delivered to existing active
  members. Withdrawal or expiry hides them from inboxes as well.
- The bell links to the notification inbox. Notifications cover announcements,
  event decisions, listing moderation and report outcomes. Members can mark
  individual messages or the entire inbox as read. Refresh to see new notices.

## Phone installation and offline access

Deploy with HTTPS. Open the homepage on Android and tap Install app. On iPhone,
use Safari → Share → Add to Home Screen. The footer keeps installation help
available after dismissing the banner. The manifest supplies the icon and
launch colors on supported platforms. Installation needs no database migration.

The worker is registered in production builds only. It caches three public
offline guide pages and two icons. On network failure a full navigation shows
the read-only newcomers guide. Accounts, API responses, photos and live
listings are never added to this cache. Change the cache version in public/sw.js
when updating the offline guide or icons.

### Optional phone alerts

1. Run push-migration.sql on the appropriate Neon branch before enabling alerts.
2. Generate a stable key pair with npx web-push generate-vapid-keys in a private
   terminal. Store VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT (a
   contact URL or mailto address) as environment variables. Keep the private key
   server-side. Keep the same pair across deployments for existing subscriptions.
3. Redeploy. Under My Account → Notifications tap Enable phone notifications.
   On iOS 16.4 or later, launch from the Home Screen first. Each device opts
   in separately. Signing out disconnects that browser from alerts.
4. Test with a new announcement or a change to an event you organized. Push
   messages only announce an inbox update. Tapping opens the inbox. In-app
   notifications continue to work without push keys.

Push delivery runs after successful admin actions in batches of ten. Delivery
is best effort. There is no external queue or retry service.

## Phase 6

Apply phase6-migration.sql after engagement-migration.sql on each existing
database before deploying. The new tables store interest and conversations
per listing. Removing the listing deletes its messages and interest records.
Old listing photos continue to work.

Choose a language in the header. French member pages use /fr. Admin tools,
existing announcements and notification content fall back to English.
Listing contact details are optional and public if supplied. Posts support
up to five JPG, PNG or WebP files, each up to 4 MB. The first photo is the cover.

Members can express interest or message the poster on a listing. Each thread
is visible to its two participants. The latest 50 messages display on the
listing. My Account links to conversations. Refresh to see replies.
Selecting a recipient reserves the giveaway. Reopening clears the selection.
Admins grant or remove community badges in Members. A badge reflects an admin
decision, not proof of identity.

## Phase 7 community boards

Open `/{lang}/community` for jobs, housing, carpooling, local businesses, volunteering, students, travel and discussions. Arabic, English and French share the same posts. These boards are separate from free listings.

Before deploying, apply `phase7-migration.sql` once per target Neon branch after the previous migrations. The script is safe to rerun. The boards reuse the existing authentication, admin IDs, notifications and Blob configuration. Account email delivery stays disabled.

Members submit posts for review and can edit or close their own posts under Community → My posts. Edits return to review. Admins can publish directly and review submissions from Admin → Community. Public comments are limited to discussions. Private threads are shared only with the author and the corresponding member. The inbox lists active conversations. Departure times use the posting device's time zone for entry and Ottawa time for display. Expired trips leave public results automatically.

Run `node --import tsx --test src/lib/board-validation.test.ts` to check board fields and upload URL rules.
