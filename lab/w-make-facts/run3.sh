#!/usr/bin/env bash
# Third live run (LEDGER 4kg, 4pt: am-8): the signed intake holds an
# early line saying a product is live and a later corrected line
# saying it is not. The business read is made; it must not say live.
# Agents on Sonnet 5.5 (4ge). Usage: lab/w-make-facts/run3.sh <jobs-root>
set -u
cd "$(dirname "$0")/../.."
export MF_JOBS_ROOT="${1:?jobs root}"
J=C-9999-J003
O=lab/w-make-facts/order-3.json
M="--job-number $J --model claude-sonnet-5-5"
mkdir -p "$MF_JOBS_ROOT/clients/C-9999/jobs/$J-website"
vf() { echo "\$ visual-flow $*"; node tools/visual-flow.mjs "$@"; echo; }
vf init $O --intake lab/w-make-facts/intake-3.json --job client \
  --client sahra-date-kitchen --order-id sahra-site
vf make $O business-read $M --name-en "Sahra Date Kitchen" \
  --name-ar "مطبخ سحرا للتمر"
cp "$MF_JOBS_ROOT/clients/C-9999/jobs/$J-website/usage.jsonl" \
  lab/w-make-facts/usage-3.jsonl
