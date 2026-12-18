#!/bin/bash
# Judge every pair that has no verdict file yet, or the ones named.
cd "$(dirname "$0")/../.." || exit 1
ids=${*:-$(node -e 'for(const p of require("./org/interface-pairs.json").pairs){const i=p.id;console.log(Array.isArray(i)?i.join(""):i)}')}
for id in $ids; do
  [ -z "$*" ] && [ -s "lab/w-gap-mcp/verdicts/$id.json" ] && continue
  node --import tsx tools/interface-beat.mjs --pair "$id" 2>&1 | tail -3
done
