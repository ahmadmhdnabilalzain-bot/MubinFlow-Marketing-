#!/bin/bash
# usage: website.sh <tree> : the 40-day website order, 4 cases by 3 ways
# of answering. No paid call, no model call. Prints one END line a case.
source "$(dirname "$0")/common.sh"
open_tree "$1"
export PATH=$TREE/node_modules/.bin:$PATH

remove_rig() {
  restore
  rm -f "$TREE/tests/journeys/proof-days.ts" \
    "$TREE/tests/journeys/proof-40.test.ts"
}
cp "$RIG/website-days.ts" tests/journeys/proof-days.ts
trap remove_rig EXIT
python3 "$RIG/website.py" || exit 1

for c in ${CASES:-none judge maker builder}; do
  for m in ${CLOSES:-none goon page}; do
    PLANT=$c CLOSE=$m OUT=$OUT/$c-$m.txt timeout 1500 \
      vitest run -c vitest.journeys.config.ts \
      tests/journeys/proof-40.test.ts --testTimeout=1450000 \
      > "$OUT/$c-$m.log" 2>&1
    grep '^END' "$OUT/$c-$m.txt" || echo "no result: $c $m"
  done
done
