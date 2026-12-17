#!/usr/bin/env bash
# Plants each fault, runs the named check, expects a failure, restores.
cd "$(dirname "$0")/../.."
DC=packages/domain-connect
run() { # name file sed-expr check...
  local name=$1 file=$2 expr=$3; shift 3
  cp "$file" /tmp/fault.bak
  sed -i "$expr" "$file"
  if cmp -s "$file" /tmp/fault.bak; then echo "$name: NOT PLANTED"; return; fi
  if "$@" >/tmp/fault.out 2>&1; then echo "$name: STILL PASSES (bad)"
  else echo "$name: fails as it should"; fi
  cp /tmp/fault.bak "$file"
  if "$@" >/tmp/fault.out 2>&1; then echo "$name: restored, passes"
  else echo "$name: restored but FAILS (bad)"; fi
}
vt() { (cd $DC && npx vitest run tests/connect-paths.test.ts tests/check.test.ts); }
chart() { node --test tools/flow-agent-code.test.mjs; }
run "F1 connect path not wired" $DC/src/hosting-next.ts \
  's/? { ...next, path: connectPath(answer) } : next/? next : next/' vt
run "F2 buy path loses clientBuys" packages/site-deploy/src/connect.ts \
  's/fallback: true, clientBuys: true,/fallback: true, clientBuys: false,/' vt
run "F3 grant-close row removed" \
  packages/marketing/src/marketing/services/step-agents.ts \
  '/"grant-close"/d' chart
run "F4 grant-close no longer used" $DC/src/check.ts \
  's/marketingStepAgent("grant-close")/{ kind: "agent", id: "x" } as never/' chart
run "F5 guide drafter not from roster" $DC/src/guide-build.ts \
  's/drafter: MARKETING_BUILD_MAKER/drafter: "web-developer"/' chart
