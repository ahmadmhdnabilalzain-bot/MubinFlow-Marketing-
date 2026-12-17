#!/bin/sh
# Judge one screen against the app references, scroll set, 3 runs.
# Usage: lab/w-app-design-6/judge.sh <name> <seed> <ours-picture>
# (needs lab/w-app-design-6/live/<name>-capture and -probe)
cd "$(dirname "$0")/../.."
MF_JOBS_ROOT=lab/w-app-design-6/jobs NODE_USE_ENV_PROXY=1 \
  node --import tsx tools/floor-all.mjs --kind app-screen --job INT-app-design-6 \
  --subject "$1" --ours "$3" --runs 3 --seed "$2" \
  --capture "lab/w-app-design-6/live/$1-capture" \
  --probe "lab/w-app-design-6/live/$1-probe" \
  --out "lab/w-app-design-6/floor/$1.json"
