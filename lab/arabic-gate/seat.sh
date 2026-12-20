#!/bin/bash
# One seat-tier run of the Arabic gate for a client group (LEDGER 4vr).
#   bash lab/arabic-gate/seat.sh <group> [jobs-root]
# Needs: the tools of tools/arabic-tools-setup.sh running (the tools
# tier is checked first), a jobs root holding
#   <root>/internal/INT-arabic-gate/order-file/cap.json  {"capUsd": 45}
# MF_USAGE_SERVICE=website is needed or the door refuses the call.
# Afterwards: node tools/lib/arabic-apply-record.mjs <group>   (sets the
# writer's changes in the store), then rerun the tools tier, then
# node tools/arabic-gate.mjs gated.
cd "$(dirname "$0")/../.." || exit 1
ROOT="${2:-/tmp/arabic-gate-jobs}"
export MF_USAGE_SERVICE=website
export ARABIC_TOOLS_PYTHON="${ARABIC_TOOLS_PYTHON:-/opt/arabic-tools/venv/bin/python}"
export CAMELTOOLS_DATA="${CAMELTOOLS_DATA:-/opt/arabic-tools/camel_data}"
mkdir -p "$ROOT/internal/INT-arabic-gate/order-file"
[ -f "$ROOT/internal/INT-arabic-gate/order-file/cap.json" ] || \
  echo '{"capUsd": 45}' > "$ROOT/internal/INT-arabic-gate/order-file/cap.json"
node tools/arabic-gate.mjs run "client:$1" --job INT-arabic-gate \
  --jobs-root "$ROOT" --log "$ROOT/spend.jsonl"
