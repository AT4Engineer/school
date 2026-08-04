#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Canvas Daily Todo — automated setup"
echo ""

# 1. Ensure .env.local exists with generated secrets
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  CRON=$(openssl rand -hex 24)
  ICAL=$(openssl rand -hex 32)
  sed -i '' "s/your_random_secret_for_cron_jobs/$CRON/" .env.local
  sed -i '' "s/your_32_char_random_encryption_key/$ICAL/" .env.local
  echo "✓ Created .env.local with generated secrets"
fi

# 2. Check if Supabase keys already configured
if grep -q "your_supabase_project_url" .env.local 2>/dev/null; then
  echo ""
  echo "Supabase keys not configured yet."
  echo ""
  echo "Option A — Supabase CLI (recommended):"
  echo "  1. Run:  npx supabase login"
  echo "  2. Create a project at https://supabase.com/dashboard"
  echo "  3. Run:  ./scripts/fill-supabase-keys.sh"
  echo ""
  echo "Option B — Manual:"
  echo "  1. Create project at https://supabase.com/dashboard"
  echo "  2. Settings → API → copy Project URL, anon key, service_role key"
  echo "  3. Edit .env.local and replace the three placeholder values"
  echo ""
  echo "Then run migration:"
  echo "  ./scripts/run-migration.sh"
  echo ""
else
  echo "✓ Supabase keys appear configured in .env.local"
fi

# 3. Install deps if needed
if [ ! -d node_modules ]; then
  npm install
  echo "✓ Dependencies installed"
fi

echo ""
echo "Start the app:"
echo "  npm run dev"
echo ""
echo "Open http://localhost:3000"
