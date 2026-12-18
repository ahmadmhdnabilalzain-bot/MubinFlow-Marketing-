#!/usr/bin/env bash
# Second live run (LEDGER 4kg, 4pt: am-6, am-7): the same fictional
# order, its intake now holding the favicon sent four times (the first
# send unread, three later ones read: 12 sends, 8 distinct files, all
# read). The business read and the client brief are made, then made
# again before the client signed anything. Agents on Sonnet 5.5 (4ge).
# Usage: lab/w-make-facts/run2.sh <jobs-root>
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
echo "# remake: nothing downstream has used the read; the brief is unsigned"
vf make $O business-read $M
vf make $O client-brief $M
cp "$MF_JOBS_ROOT/clients/C-9999/jobs/$J-website/usage.jsonl" \
  lab/w-make-facts/usage-2.jsonl
