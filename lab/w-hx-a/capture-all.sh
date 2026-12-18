#!/bin/sh
# Full capture (desktop, phone, scroll video) of each URL in a list,
# 4 at once, skipping pages already done. Output stays in shots/ (private).
#   sh lab/w-hx-a/capture-all.sh lab/w-hx-a/nonsound-list.txt
cd "$(dirname "$0")/../.." || exit 1
mkdir -p lab/w-hx-a/shots/capture
xargs -P 4 -I{} sh -c 's=$(basename {}); d=lab/w-hx-a/shots/capture/$s;
  [ -f $d/manifest.json ] || timeout 600 node --import tsx \
  tools/capture.mjs {} --out $d --video > $d.log 2>&1' < "$1"
