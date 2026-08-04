#!/usr/bin/env bash
# Run migration SQL against Supabase via psql or Supabase SQL API
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ ! -f .env.local ]; then
  echo "Error: .env.local not found. Run ./scripts/setup.sh first."
  exit 1
fi

# shellcheck disable=SC1091
source .env.local 2>/dev/null || true

if [ "${NEXT_PUBLIC_SUPABASE_URL:-}" = "your_supabase_project_url" ] || [ -z "${NEXT_PUBLIC_SUPABASE_URL:-}" ]; then
  echo "Error: Set Supabase keys in .env.local first."
  exit 1
fi

echo "==> Running database migration"
echo ""
echo "Copy the contents of supabase/migration.sql and run it in:"
echo "  Supabase Dashboard → SQL Editor → New query → Paste → Run"
echo ""
echo "Or if you have psql and the database connection string:"
echo "  psql \"\$DATABASE_URL\" -f supabase/migration.sql"
echo ""
echo "Migration file: $ROOT/supabase/migration.sql"
