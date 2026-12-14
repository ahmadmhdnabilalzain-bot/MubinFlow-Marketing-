#!/usr/bin/env bash
# Copies the shared public assets (models, HDRI, posters) into the
# Astro and Next apps, which need them in their own public/ folder.
set -euo pipefail
cd "$(dirname "$0")/.."
for app in astro next; do
  cp public/grain.svg "$app/public/grain.svg"
  for d in models hdr posters; do
    [ -d "public/$d" ] || continue
    rm -rf "$app/public/$d"; cp -r "public/$d" "$app/public/$d"
  done
done
echo synced
