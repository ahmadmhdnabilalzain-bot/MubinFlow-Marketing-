#!/bin/bash
# usage: media.sh <tree> <seed> : one seed of the media order, four cases
# (straight, cut five times, cut at first status, cut at first submit).
# Pass: the straight count of sends in every case, none twice, every
# piece delivered, no open row (the submit cut keeps one row for the
# answer that was lost). No paid call, no model call.
source "$(dirname "$0")/common.sh"
open_tree "$1"
SEED=${2:-1}

assets() {
  mkdir -p "$OUT/assets"
  local s
  for s in 1x1:1080x1080 4x5:1080x1350 9x16:1080x1920 \
    16x9:1920x1080 2x3:1080x1620; do
    ffmpeg -v error -f lavfi -i "mandelbrot=s=${s#*:}" -frames:v 1 \
      "$OUT/assets/r-${s%:*}.png"
  done
  ffmpeg -v error -f lavfi -i mandelbrot=s=1080x1920:r=25 -t 5 \
    -pix_fmt yuv420p "$OUT/assets/s.mp4"
  ffmpeg -v error -f lavfi -i sine=duration=3 "$OUT/assets/s.mp3"
  echo '{"held":false,"needs":[]}' > "$OUT/assets/hold.json"
}

install_rig() {
  local n
  cp "$RIG/seats.mjs" tools/lib/proof-seats.mjs
  cp "$RIG/seller.mjs" tools/lib/proof-seller.mjs
  cp "$RIG/media-rehearsal.mjs" tools/lib/proof-rehearsal.mjs
  cp "$RIG/media-run.mjs" tools/lib/proof-run.mjs
  python3 "$RIG/seams.py" || exit 1
}

remove_rig() {
  restore
  rm -f "$TREE/tools/lib/proof-seats.mjs" \
    "$TREE/tools/lib/proof-seller.mjs" \
    "$TREE/tools/lib/proof-rehearsal.mjs" \
    "$TREE/tools/lib/proof-run.mjs"
}

run() { # <order dir> <log name>
  MARKETING_PAID_JOBS=$1/paid-jobs ORDER_DIR=$1 \
    timeout 260 node --import tsx tools/lib/proof-run.mjs > "$1/$2.log" 2>&1
}

new_order() {
  local d
  d=$(mktemp -d "$OUT/$1-XXXX")
  fresh_pool "$d"
  echo "$d"
}

report() { # <title> <order dir> <log name>
  echo "== $1"
  python3 -I "$RIG/tally.py" "$2/places.log"
  grep "delivered piece" "$2/$3.log" | cut -c1-100
  echo "open rows: $(grep -c '^ *ROW ' "$2/$3.log")"
}

assets
export PROOF_ASSETS=$OUT/assets
export MF_JUDGING_HOLD_FILE=$OUT/assets/hold.json
install_rig
trap remove_rig EXIT

S=$(new_order straight)
run "$S" first
report straight "$S" first

RANDOM=$SEED
C=$(new_order cuts)
for i in 1 2 3 4 5; do
  KILL_AT=$((60 + RANDOM % 900)) run "$C" "cut$i"
done
run "$C" end
run "$C" again
report "seed $SEED cut five times" "$C" again

for moment in status submit; do
  N=$(new_order "$moment")
  KILL_MOMENT=$moment run "$N" cut
  run "$N" end
  run "$N" again
  report "cut at first $moment" "$N" again
done
