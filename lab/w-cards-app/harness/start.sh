#!/usr/bin/env bash
# One clean run up to a paid order: a new database, the seed walk, the
# read-back. Then start the worker: `npx tsx .../worker.ts`.
set -eu
cd "$(dirname "$0")/../../.."
H=lab/w-cards-app/harness
pkill -9 -f "harness/worker.ts" || true
sleep 1
psql -h 127.0.0.1 -p 5439 -U postgres -qc "drop database if exists cards" \
  -c "create database cards"
npx tsx "$H/seed.ts" > /var/tmp/seed.out 2>&1
grep '^{' /var/tmp/seed.out
cp /var/tmp/seed.out "${PROOF_RUN:-/var/tmp/cards-proof}/seed.out"
# the worker opens the order file from the paid event
timeout 40 npx tsx "$H/worker.ts" >/var/tmp/first-worker.log 2>&1 || true
npx tsx "$H/readback.ts"
# the first tick met the read-back hold and backs off 15 minutes; an
# operator's retry, here by dropping that one job row
psql -h 127.0.0.1 -p 5439 -U postgres -d cards -qc "delete from host_kv \
where area='svc/job-state' and key like '%website-order%'"
