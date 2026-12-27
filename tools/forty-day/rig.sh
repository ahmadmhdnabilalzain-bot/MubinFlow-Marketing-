#!/bin/bash
# usage: rig.sh <checkout> <tag>: one order, forty days, on that head
D="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "${1:?checkout}" && pwd)" || exit 1
OUT="${OUT:-/tmp/forty-day}/${2:?tag}"
cd "$ROOT" || exit 1
if [ -n "$(git status --porcelain)" ]; then
  echo "the checkout must be clean"; exit 1
fi
git log -1 --format='head %h %s'
rm -rf -- "$OUT"; mkdir -p "$OUT/order"
echo '{"held":false,"needs":[]}' > "$OUT/hold.json"
ffmpeg -v error -y -f lavfi -i testsrc2=size=1080x1920:rate=30:duration=5 \
  -pix_fmt yuv420p "$OUT/s.mp4" || exit 1
ffmpeg -v error -y -f lavfi -i sine=duration=3 "$OUT/s.mp3" || exit 1
[ -d pool ] && mv pool "$OUT/pool-aside"
cp "$D/rehearsal.mjs" tools/lib/zz-reh.mjs
cp "$D/sched.mjs" tools/lib/zz-sched.mjs
python3 -I "$D/mk-run.py" || exit 1
env LOSE=0 SILENT= LONG=1 SIGNUP=1 TALK_CLOCK=1 WAIT= \
  DESIGNFAIL="${HELD:-}" BACK="${BACKDAY:-}" \
  ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1 \
  MF_JUDGING_HOLD_FILE="$OUT/hold.json" ORDER_DIR="$OUT/order" \
  MARKETING_PAID_JOBS="$OUT/order/paid" \
  MP4="$OUT/s.mp4" MP3="$OUT/s.mp3" \
  timeout 2400 node --import tsx tools/lib/zz-reh.mjs > "$OUT/run.log" 2>&1
echo "rc=$?"
# the tree was clean: what is untracked here now is the run's own
rm -f tools/lib/zz-sched.mjs tools/lib/zz-reh.mjs tools/lib/zz-run-social.mjs
git ls-files --others --exclude-standard -z jobs spend | xargs -0 -r rm -f --
rm -rf -- "$ROOT/pool"
[ -d "$OUT/pool-aside" ] && mv "$OUT/pool-aside" pool
git checkout -q -- jobs spend org/monitor 2>/dev/null
python3 -I "$D/table.py" "$OUT/run.log"
git status --short | head -5
