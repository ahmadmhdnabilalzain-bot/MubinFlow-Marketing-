#!/usr/bin/env bash
# What a box needs to render and assemble the social order's media,
# beyond the node packages. Checks first and installs only what is
# missing, so it is safe to run again. Run from the repository root, by
# the image build or on the host before an order.
#   bash tools/render-tools-setup.sh            install what is missing
#   bash tools/render-tools-setup.sh --check    only say what is missing
# The image list: apt ffmpeg, espeak-ng; the studio fonts (fetched by
# packages/studio/scripts/fetch-assets.mjs). The Arabic checkers have
# their own script: tools/arabic-tools-setup.sh.
set -euo pipefail
FONT=packages/studio/assets/fonts/IBMPlexSans-Regular.woff2
apt_missing=()
command -v ffmpeg >/dev/null || apt_missing+=(ffmpeg)
command -v espeak-ng >/dev/null || apt_missing+=(espeak-ng)
fonts_missing=0
[ -f "$FONT" ] || fonts_missing=1
if [ "${#apt_missing[@]}" = 0 ] && [ "$fonts_missing" = 0 ]; then
  echo "render tools: all there"; exit 0
fi
echo "render tools missing: ${apt_missing[*]:-}" \
  "$([ "$fonts_missing" = 1 ] && echo studio-fonts)"
[ "${1:-}" = "--check" ] && exit 1
if [ "${#apt_missing[@]}" != 0 ]; then
  apt-get update -qq || true
  apt-get install -y "${apt_missing[@]}"
fi
if [ "$fonts_missing" = 1 ]; then
  node packages/studio/scripts/fetch-assets.mjs
fi
[ -f "$FONT" ] || { echo "the studio fonts are still missing"; exit 1; }
