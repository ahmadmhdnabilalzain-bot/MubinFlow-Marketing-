#!/bin/sh
# Starts apps/web at the root on :3101 over the demo run (full).
# Usage: lab/w-app-design-6/serve.sh <runs-folder>
cd "$(dirname "$0")/../../apps/web"
MARKETING_BASE_PATH= MARKETING_RUN_FOLDER="$1/full" MARKETING_DEV_SIGNIN=1 \
  NODE_OPTIONS="--import tsx" exec npx next dev -p 3101
