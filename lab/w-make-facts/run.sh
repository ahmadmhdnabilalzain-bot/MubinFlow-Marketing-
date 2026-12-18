#!/usr/bin/env bash
# Live run of `make` with the uploads facts and the meta-talk check
# (LEDGER 4kg, 4pt: am-4, am-5): a fictional UAE order whose signed
# intake records eight uploads, a favicon PNG among them, all read.
# Every step is a command of tools/visual-flow.mjs. Agents run on
# Sonnet 5.5 (4ge). Usage: lab/w-make-facts/run.sh <jobs-root>
set -u
cd "$(dirname "$0")/../.."
export MF_JOBS_ROOT="${1:?jobs root}"
J=C-9999-J002
O=lab/w-make-facts/order.json
M="--job-number $J --model claude-sonnet-5-5"
mkdir -p "$MF_JOBS_ROOT/clients/C-9999/jobs/$J-website"
vf() { echo "\$ visual-flow $*"; node tools/visual-flow.mjs "$@"; echo; }
vf init $O --intake lab/w-make-facts/intake.json --job client \
  --client sahra-date-kitchen --order-id sahra-site
vf make $O business-read $M --name-en "Sahra Date Kitchen" \
  --name-ar "مطبخ سحرا للتمر"
vf make $O client-brief $M
cp "$MF_JOBS_ROOT/clients/C-9999/jobs/$J-website/usage.jsonl" \
  lab/w-make-facts/usage.jsonl
