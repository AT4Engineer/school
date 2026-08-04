# Deploy for Chromebook / school access

Your Chromebook needs a **public HTTPS URL**. Local Wi‑Fi only works at home on the same network.

## Option A — Same Wi‑Fi at home (quick test)

1. On your Mac, run:
   ```bash
   npm run dev
   ```
2. Find your Mac's IP: **System Settings → Network → Wi‑Fi → Details** (e.g. `192.168.1.42`)
3. On your Chromebook (same Wi‑Fi), open: `http://192.168.1.42:3000`

This will **not** work at school — different network.

---

## Option B — Vercel + Supabase (works anywhere, including school)

### 1. Create Supabase project (~5 min)

1. [supabase.com](https://supabase.com) → New project
2. **SQL Editor** → paste & run [`supabase/migration.sql`](supabase/migration.sql)
3. **Authentication → Providers** → enable Email
4. **Authentication → URL Configuration**:
   - Site URL: `https://YOUR-APP.vercel.app` (update after deploy)
   - Redirect URLs: `https://YOUR-APP.vercel.app/auth/callback`
5. **Settings → API** → copy Project URL, anon key, service_role key

### 2. Push to GitHub

```bash
git init
git add .
git commit -m "Canvas daily todo app"
# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USER/canvas-daily-todo.git
git push -u origin main
```

### 3. Deploy on Vercel

1. [vercel.com](https://vercel.com) → Add New Project → import your repo
2. Add environment variables:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase API settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key |
| `CRON_SECRET` | random string (same as .env.local) |
| `ICAL_ENCRYPTION_KEY` | random string (same as .env.local) |
| `LOCAL_MODE` | `false` |
| `NEXT_PUBLIC_LOCAL_MODE` | `false` |

3. Deploy → copy your `*.vercel.app` URL
4. Update Supabase redirect URLs with that URL
5. Open the URL on your Chromebook → sign in with email magic link

### 4. Cron jobs

`vercel.json` already configures sync every 30 min and streak checks at midnight. Vercel sends `CRON_SECRET` automatically when that env var is set.

---

## After deploy

1. Open the Vercel URL on your Chromebook
2. Sign in with your email (magic link)
3. **Settings** → paste Canvas Calendar Feed URL
4. Use **Today** and **Upcoming** tabs

Bookmark the URL on your Chromebook for quick access.
