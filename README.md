# Canvas Daily Todo

A personal anti-procrastination app that syncs your Canvas calendar into a daily to-do list with streak tracking.

## Features

- Auto-sync assignments and calendar events from Canvas iCal feed
- Manual task entry for Module page items
- Daily streak tracking with end-of-day evaluation
- Overdue carry-over with visible flags
- Mobile-first dark UI

## Quick start (no Supabase needed)

The app runs in **local mode** by default — no external accounts required.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or whichever port Next.js prints).

1. Enter any email → click **Continue**
2. Go to **Settings** → paste your Canvas iCal feed URL
3. Start checking off tasks on the **Today** page

Data is stored locally in `.data/app.db`.

---

## Production setup (Supabase + Vercel)

For access from school on any device, deploy with Supabase:


1. Create a free project at [supabase.com](https://supabase.com)
2. Run the SQL in [`supabase/migration.sql`](supabase/migration.sql) in the SQL Editor
3. Enable Email auth under Authentication → Providers
4. Add your site URL to Authentication → URL Configuration:
   - Site URL: `http://localhost:3000` (dev) or your Vercel URL
   - Redirect URLs: `http://localhost:3000/auth/callback`, `https://your-app.vercel.app/auth/callback`

### 2. Environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API (service role) |
| `CRON_SECRET` | Generate a random string |
| `ICAL_ENCRYPTION_KEY` | Generate a random 32+ char string |

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Connect Canvas

1. Log into Canvas → Calendar → Calendar Feed
2. Copy the `.ics` URL
3. Paste it in Settings in the app

## Deploy to Vercel

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all env vars from `.env.local`
4. Deploy — cron jobs in `vercel.json` run automatically

## Cron jobs

| Schedule | Endpoint | Purpose |
|---|---|---|
| Every 30 min | `/api/cron/sync` | Sync all users' Canvas feeds |
| Daily 00:05 UTC | `/api/cron/eod` | Evaluate streaks at end of day |

Both require `Authorization: Bearer <CRON_SECRET>` header (Vercel adds this automatically when `CRON_SECRET` is set).
