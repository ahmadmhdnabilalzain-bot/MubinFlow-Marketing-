#!/usr/bin/env bash
# A live run of every row mover on today's tree (LEDGER 4op): each is run
# for real; the catalogue files are hashed before and after, and the
# counts of rows standing on a verdict are printed. Run from the root:
#   bash lab/w-void-verdicts/movers-run.sh
set -u
hash() { cat org/horizonx-catalogue/{b,c,d,d2,d3}.json | sha256sum | cut -c1-12; }
count() { node lab/w-void-verdicts/count-plain.mjs; }
step() {
  local name="$1"; shift
  local h0; h0=$(hash)
  echo "== $name"; echo "   run: $*"
  "$@" 2>&1 | sed 's/^/   | /' | head -12
  local h1; h1=$(hash)
  echo "   catalogue hash $h0 -> $h1 ($([ "$h0" = "$h1" ] && echo unchanged || echo CHANGED))"
}
echo "today $(date -u +%FT%TZ)"
echo "counts before: $(count)"
step "cursor rows" node tools/cursors-rows.mjs
step "interface rows (MCP)" node tools/interface-rows.mjs
step "logo rows" node tools/logo-rows.mjs
step "props rows" node tools/props-rows.mjs
step "image-effect rows" node packages/image-effects/live/rows.mjs
step "shader rows" node --import tsx packages/shader-library/live/update-catalogue.ts
step "void migration" node tools/verdict-void-rows.mjs
echo "counts after: $(count)"
