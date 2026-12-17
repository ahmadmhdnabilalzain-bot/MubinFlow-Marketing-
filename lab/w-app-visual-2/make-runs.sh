#!/bin/sh
# Makes the two demo run folders the screens are shot on:
#   $1/full  an open order, a job, a chat, a plan with tiers, figures
#   $1/empty the same client with no recommendation (plan: empty)
# Usage: lab/w-app-visual-2/make-runs.sh <folder>   (run from anywhere)
set -e
cd "$(dirname "$0")/../../apps/web"
for kind in full empty; do
  d="$1/$kind"; rm -rf "$d"
  npx tsx scripts/make-demo-run.ts "$d"
  for s in add-pieces add-figures add-returned; do
    npx tsx scripts/$s.ts "$d"; done
done
MARKETING_RUN_FOLDER="$1/full" npx tsx scripts/add-plan-chat.ts
