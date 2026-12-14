#!/bin/bash
# The lead's checks after every merge (HANDOVER.md, "START HERE" 4).
# Expect: line length ok, org ok, "ALL: 57 validated, 0 absent,
# 0 failed", "# fail 0" twice, "sources ok", agent files up to date.
cd "$(dirname "$0")/.." || exit 1
npm run -s gen >/dev/null
node tools/check-lines.mjs | tail -3
node tools/check-org.mjs | tail -1
node tools/validate-pack.mjs --all | grep -E "FAIL|ALL:" | tail -5
node --test tools/*.test.mjs 2>&1 | grep -E "^# (pass|fail)|^not ok"
node --test skills/*/scripts/*.test.mjs 2>&1 |
  grep -E "^# (pass|fail)|^not ok"
npm run -s gen:check | tail -1
python3 tools/check-sources.py
# CI "quick" job runs the same typecheck (check.yml: npm run typecheck).
echo "typecheck (packages, as CI)"
npm run typecheck 2>&1 | tail -15
[ "${PIPESTATUS[0]}" -eq 0 ] || exit 1
# CI "package-tests" job runs the suites that must stay green.
echo "package tests (npm run test:core, as CI)"
npm run test:core 2>&1 | tail -15
[ "${PIPESTATUS[0]}" -eq 0 ] || exit 1
