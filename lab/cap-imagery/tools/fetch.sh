#!/bin/sh
# Re-download the CC0 source photos (git-ignored). Run from lab root.
set -e
mkdir -p assets/src
for id in quarry_02 aarfontein_dawn goegap; do
  curl -sS -m 60 -o "assets/src/$id.png" \
    "https://cdn.polyhaven.com/asset_img/primary/$id.png?height=1200"
done
cp ../craft-3d/public/screens/dashboard-*.jpg assets/src/
