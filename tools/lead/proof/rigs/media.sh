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
  cp "$RIG/media-host-goon.test.ts" \
    packages/host-prod/tests/proof-host-goon.test.ts
  python3 "$RIG/seams.py" || exit 1
}

remove_rig() {
  restore
  rm -f "$TREE/tools/lib/proof-seats.mjs" \
    "$TREE/tools/lib/proof-seller.mjs" \
    "$TREE/tools/lib/proof-rehearsal.mjs" \
    "$TREE/tools/lib/proof-run.mjs" \
    "$TREE/packages/host-prod/tests/proof-host-goon.test.ts"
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

rows() { grep -c '^ *ROW ' "$1"; }

# the one go-on: ROAD=host answers it on the prod host's own road
go_on() { # <order dir>
  if [ "${ROAD:-direct}" != host ]; then PRESS=1 run "$1" goon; return; fi
  (cd packages/host-prod && RIG_ROOT=$1/order timeout 260 \
    npx vitest run tests/proof-host-goon.test.ts > "$1/host.log" 2>&1) \
    || { echo "host road failed"; tail -30 "$1/host.log"; }
  grep 'host road:' "$1/host.log"
  run "$1" goon
}

# held with a row and not finished: one go-on, then the run again
report() { # <title> <order dir> <log name>
  local log=$3 held seller
  held=$(rows "$2/$log.log")
  if [ "$held" -gt 0 ] && ! grep -q "^delivered true" "$2/$log.log"; then
    # read before the go-on: the seller's log as the order was held
    seller=$(python3 -I "$RIG/unfiled.py" "$2" "$2/$log.log")
    go_on "$2"
    log=goon
  fi
  echo "== $1"
  [ "$log" = goon ] && echo "went on: $held held rows; $seller"
  python3 -I "$RIG/tally.py" "$2/places.log"
  grep "delivered piece" "$2/$log.log" | cut -c1-100
  echo "open rows: $(rows "$2/$log.log")"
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

# named moments: one cut at that write (MOMENTS="906 124")
for at in ${MOMENTS:-}; do
  W=$(new_order "at$at")
  KILL_AT=$at run "$W" cut
  run "$W" end
  run "$W" again
  report "cut at write $at" "$W" again
done
[ -n "${MOMENTS:-}" ] && exit 0

for moment in status submit; do
  N=$(new_order "$moment")
  KILL_MOMENT=$moment run "$N" cut
  run "$N" end
  run "$N" again
  report "cut at first $moment" "$N" again
done
