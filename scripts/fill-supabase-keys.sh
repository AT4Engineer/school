#!/usr/bin/env bash
# Fill .env.local with Supabase keys from CLI-linked project
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ ! -f .env.local ]; then
  cp .env.example .env.local
fi

# Requires: npx supabase link (or supabase status for local)
echo "Fetching Supabase project keys..."
echo ""
echo "Paste your values from Supabase Dashboard → Settings → API:"
echo ""

read -rp "Project URL: " SUPABASE_URL
read -rp "anon public key: " ANON_KEY
read -rsp "service_role key: " SERVICE_KEY
echo ""

sed -i '' "s|NEXT_PUBLIC_SUPABASE_URL=.*|NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL|" .env.local
sed -i '' "s|NEXT_PUBLIC_SUPABASE_ANON_KEY=.*|NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON_KEY|" .env.local
sed -i '' "s|SUPABASE_SERVICE_ROLE_KEY=.*|SUPABASE_SERVICE_ROLE_KEY=$SERVICE_KEY|" .env.local

echo "✓ .env.local updated"
