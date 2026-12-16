#!/bin/bash
# Plants faults on a copy of the tree and records what the chart check
# says, then removes each fault and shows it passes (LEDGER 4ln).
set -u
SRC=$(cd "$(dirname "$0")/../.." && pwd)
T=$(mktemp -d)
(cd "$SRC" && git ls-files -co --exclude-standard | tar -T - -cf -) \
  | tar -x -C "$T"
ln -s "$SRC/node_modules" "$T/node_modules"
cd "$T"
chk() { node tools/flow-map.mjs --check 2>&1 | head -${2:-3}; }
echo "== baseline"; chk
echo "== fault 1: delete the export councilProblems"
cp tools/lib/order-wiring.mjs /tmp/ow.bak
sed -i 's/^export function councilProblems/function councilProblems/' \
  tools/lib/order-wiring.mjs
chk
cp /tmp/ow.bak tools/lib/order-wiring.mjs; echo "-- removed:"; chk
echo "== fault 2: rename the test that proves payProblems"
mv tools/order-wiring.test.mjs tools/order-wiring.renamed.mjs
chk 2
mv tools/order-wiring.renamed.mjs tools/order-wiring.test.mjs
echo "-- removed:"; chk
echo "== fault 5: a graph element: unexport chosenProblems (premium loop)"
cp tools/lib/step-loop.mjs /tmp/sl.bak
sed -i 's/^export function chosenProblems/function chosenProblems/' \
  tools/lib/step-loop.mjs
node tools/flow-map.mjs --check 2>&1 | grep -E "graph|differs" | head -4
cp /tmp/sl.bak tools/lib/step-loop.mjs; echo "-- removed:"; chk
echo "== fault 6: a function nothing calls (unwired) is a gap, not proof"
grep -c "marketingFinalApproval" docs/flow-map/flow.json
echo "== fault 3: edit flow.json by hand"
sed -i '0,/"intake"/s//"in-take"/' docs/flow-map/flow.json
chk
node tools/flow-map.mjs >/dev/null; echo "-- regenerated:"; chk
echo "== fault 4: edit index.html by hand"
sed -i 's/Website job flow/Edited/' docs/flow-map/index.html
node tools/flow-map-html.mjs --check
node tools/flow-map-html.mjs >/dev/null; echo "-- regenerated:"
node tools/flow-map-html.mjs --check
rm -rf "$T"
