#!/bin/bash
# regen.sh [worktree]: regenerate, register, check and stage everything.
cd "${1:-.}" || exit 1
set -o pipefail
(npm run -s gen && npm run -s gen:web-blocks && node tools/gen-owner-terms.mjs \
  && node --import tsx tools/step-tools.mjs --write \
  && node tools/build-pool.mjs \
  && node tools/pool.mjs ingest-generated \
  && node tools/pool.mjs ingest-changed) 2>&1 | tail -12 || echo "GENERATORS FAILED: read the lines above"
npm run -s gen:text 2>&1 | tail -2 || echo "GEN:TEXT FAILED"
node tools/arabic-queue.mjs 2>&1 | tail -1 || echo "ARABIC QUEUE FAILED"
git add -A
node tools/rules-register.mjs build 2>&1 | tail -1
# the register writes a file the text generator also reads: once more
npm run -s gen:text 2>&1 | tail -1 || echo "GEN:TEXT FAILED"
git add -A
git restore --staged --worktree spend lab/door-ab/gated.json
git add -A
node tools/pool.mjs ingest-check 2>&1 | tail -5
node tools/check-lines.mjs 2>&1 | tail -5
node --test tools/ledger-map.test.mjs tools/ledger-scope.test.mjs \
  tools/rules-register.test.mjs tools/rules-register-sweep.test.mjs 2>&1 \
  | grep -E '^not ok|^# (pass|fail)'
git status -s | head -20
