#!/usr/bin/env bash
# The worker is killed once, mid pictures (two done, three in flight),
# then started again; it stops at the client's turn, the pick.
set -eu
cd "$(dirname "$0")/../../.."
H=lab/w-cards-app/harness
R="${PROOF_RUN:-/var/tmp/cards-proof}"
db() { psql -h 127.0.0.1 -p 5439 -U postgres -d cards -tAc "$1"; }
(npx tsx "$H/worker.ts" >"$R/worker-1.log" 2>&1 &)
for _ in $(seq 90); do
  sleep 1
  [ -f "$R/calls.log" ] && [ "$(grep -c "done image" "$R/calls.log")" -ge 2 ] && break
done
pkill -9 -f "harness/worker.ts"
date -u +"KILLED %FT%TZ" | tee "$R/killed.txt"
cp "$R/calls.log" "$R/calls-at-kill.log"
sleep 3
(npx tsx "$H/worker.ts" >"$R/worker-2.log" 2>&1 &)
for _ in $(seq 120); do
  sleep 2
  db "select value from host_kv where area='svc/website-order'" \
    | grep -q '"step":"pick"' && break
done
date -u +"AT PICK %FT%TZ"
