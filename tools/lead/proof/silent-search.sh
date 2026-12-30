#!/usr/bin/env bash
# One run: SEAT=<role|none> HOW=unreachable|late CLOSE=nobody|goon|page
# [DAYS=40] [OUT=file] tools/lead/proof/silent-search.sh
# Needs pnpm install and npm run gen. No paid call and no model call.
set -u
root="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$root" || exit 2
at=packages/host-prod/tests/zz-silent-search.test.ts
cp tools/lead/proof/silent-search.rig.ts "$at"
cp org/gen-loop.json /tmp/silent-gen-loop.$$
node -e 'const f="org/gen-loop.json",fs=require("fs");
const c=JSON.parse(fs.readFileSync(f));c.reviewHold.held=false;
fs.writeFileSync(f,JSON.stringify(c,null,2)+"\n")'
node tools/build-pool.mjs >/dev/null
( cd packages/host-prod && ANTHROPIC_BASE_URL=http://127.0.0.1:9 \
  NO_PROXY=127.0.0.1 TALK_CLOCK=1 npx vitest run \
  tests/zz-silent-search.test.ts --pool=forks --testTimeout=900000 \
  --disableConsoleIntercept )
code=$?
rm -f "$at" "spend/$(date -u +%F).jsonl"
cp /tmp/silent-gen-loop.$$ org/gen-loop.json
rm -f /tmp/silent-gen-loop.$$
git checkout -q -- jobs org
exit $code
