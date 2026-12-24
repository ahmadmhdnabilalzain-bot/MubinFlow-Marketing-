#!/bin/bash
# push.sh: pushes the lead's branch only when the quick checks pass, so a
# file that is not in the pool's map never reaches GitHub's run.
# The checks run side by side; one that fails is named, nothing is pushed.
cd "$(dirname "$0")/../.." || exit 1
# a commit made while regen.sh still writes carries half its files
pgrep -f lead/regen.sh >/dev/null && { echo "REFUSED: regen runs"; exit 1; }
T=$(mktemp -d)
run() { "${@:2}" >"$T/$1.log" 2>&1; echo $? >"$T/$1.code"; }
run pool npm run -s pool:chk &
run ingests npm run -s pool:ing &
run gentext npm run -s gen:text:chk &
run lines node tools/check-lines.mjs &
run names node tools/check-names.mjs &
run weak node tools/weak-tests.mjs &
run entry npm run -s clean:entry &
# the two tests on HANDOVER.md: too long, or a unit called done unproved
run handover node --import tsx --test tools/done-gate.test.mjs \
  tools/rules-4up.test.mjs &
# types: the packages that differ from what GitHub already has; every one
# when a tools file that a package reads has changed
base=origin/$(git rev-parse --abbrev-ref HEAD)
only=(--filter "[$base]")
[ "$(node tools/lead/types-reach.mjs "$base")" = changed ] || only=()
run types pnpm -r "${only[@]}" --if-present typecheck &
wait
bad=0
for f in "$T"/*.code; do
  [ "$(cat "$f")" = 0 ] && continue
  bad=1
  echo "REFUSED: $(basename "$f" .code)"
  grep -A7 "^not ok" "${f%.code}.log" | head -20
  tail -5 "${f%.code}.log"
done
rm -rf "$T"
[ $bad = 1 ] && exit 1
[ -n "$(git status --porcelain)" ] && { echo "REFUSED: not committed"; exit 1; }
git push -q origin HEAD && git status -sb | head -1
