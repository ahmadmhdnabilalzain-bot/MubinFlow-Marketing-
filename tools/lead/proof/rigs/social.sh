#!/bin/bash
# usage: social.sh <tree> : the 40-day social order, 6 cases by 3 ways of
# answering. No paid call, no model call. Prints one END line a case.
source "$(dirname "$0")/common.sh"
open_tree "$1"
T=$TREE/packages/host-prod/tests

remove_rig() {
  restore
  rm -f "$TREE/tools/lib/proof-seats.mjs" \
    "$TREE/tools/lib/proof-seat-run.mjs" \
    "$TREE/packages/host-prod/tests/proof-social-order.ts" \
    "$TREE/packages/host-prod/tests/proof-social-40.test.ts"
}
cp "$RIG/seats.mjs" tools/lib/proof-seats.mjs
cp "$RIG/seat-run.mjs" tools/lib/proof-seat-run.mjs
cp "$RIG/social-order.ts" "$T/proof-social-order.ts"
cp "$RIG/social-40.test.ts" "$T/proof-social-40.test.ts"
trap remove_rig EXIT
python3 "$RIG/review-open.py"
node tools/build-pool.mjs > "$OUT/pool.log" || exit 1

cd packages/host-prod || exit 1
for c in ${CASES:-clean writer judge picture down lost}; do
  for m in ${CLOSES:-none page tool}; do
    CASE=$c CLOSE=$m OUT=$OUT/$c-$m.txt timeout 900 \
      npx --no-install vitest run tests/proof-social-40.test.ts \
      --pool=forks --testTimeout=850000 > "$OUT/$c-$m.log" 2>&1
    grep '^END' "$OUT/$c-$m.txt" || echo "no result: $c $m"
  done
done
