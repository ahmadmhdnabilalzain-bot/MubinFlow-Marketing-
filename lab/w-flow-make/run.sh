#!/usr/bin/env bash
# Live run of `make` and `signoff` (LEDGER 4kg, 4lc): a fictional UAE
# order, every step through tools/visual-flow.mjs, nothing by hand.
# The intake is the repository's signed-intake test kit (the intake chat
# itself is not part of this unit). Agents run on Sonnet 5.5 (4ge).
# Usage: lab/w-flow-make/run.sh <jobs-root>   (outside the repository)
set -u
cd "$(dirname "$0")/../.."
export MF_JOBS_ROOT="${1:?jobs root}"
J=C-0099-J001
O=lab/w-flow-make/order.json
M="--job-number $J --model claude-sonnet-5-5"
mkdir -p "$MF_JOBS_ROOT/clients/C-0099/jobs/$J-website"
vf() { echo "\$ visual-flow $*"; node tools/visual-flow.mjs "$@"; echo; }
vf init $O --intake lab/w-flow-make/intake.json --job client \
  --client nakhla-tea-rooms --order-id nakhla-site
vf make $O business-read $M --name-en "Nakhla Tea Rooms" \
  --name-ar "مقهى نخلة للشاي"
vf make $O client-brief $M
vf signoff $O client-brief --typed "تم التأكيد"
vf make $O assessment-website $M
vf council $O --preflight --job-number $J
cp "$MF_JOBS_ROOT/clients/C-0099/jobs/$J-website/usage.jsonl" \
  lab/w-flow-make/usage.jsonl

# what the order needs next, now the chain is signed (main allows `next`
# while the judging hold is on)
vf next $O
