#!/bin/bash
# Re-encodes each recording above 600 KB to VP9 at most 640 px wide and
# 15 s long, so the private push stays small. Safe to run twice.
cd "$(dirname "$0")/../.."
find lab/w-hx-c/shots -name '*.webm' -size +600k -print0 \
 | xargs -0 -P "${JOBS:-2}" -I{} bash -c '
  f="{}"; t="${f%.webm}.small.webm"
  ffmpeg -loglevel error -y -t 15 -i "$f" -an -c:v libvpx-vp9 -crf 42 -b:v 0 \
    -vf "scale=min(640\,iw):-2" -deadline realtime -cpu-used 8 "$t" \
  && mv "$t" "$f" || rm -f "$t"'
