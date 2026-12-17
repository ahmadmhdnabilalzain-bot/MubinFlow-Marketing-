#!/bin/bash
# One capture, then keep only the pictures and the recording that are
# listed in shots.sha256 (pages and sections folders are dropped).
slug="$1"; d="lab/w-hx-b/shots/$slug"
[ -f "$d/.done" ] && exit 0
mkdir -p "$d"
if timeout 240 node tools/capture.mjs "https://horizonx.so/explore/$slug" \
  --out "$d" --video > "$d/capture.log" 2>&1; then
  rm -rf "$d/sections" "$d/assets" "$d/desktop-full.png" "$d/phone-full.png"
  touch "$d/.done"
else
  echo "FAIL $slug $(tail -1 "$d/capture.log")" >> lab/w-hx-b/capture-fail.log
fi
