#!/usr/bin/env bash
# The real app (next dev) on the rehearsal's configuration and database.
set -eu
cd "$(dirname "$0")/../../.."
H="$PWD/lab/w-cards-app/harness"
eval "$(npx tsx "$H/env.ts")"
cd apps/web
NODE_OPTIONS="--import tsx" exec npx next dev -p "${PORT:-3141}"
