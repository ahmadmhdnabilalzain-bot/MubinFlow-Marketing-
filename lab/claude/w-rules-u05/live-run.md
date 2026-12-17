# Live run U05, 2026-12-17: real tools on the real repository

## 4bw: the hook run as Claude Code runs it (stdin JSON, exit code)
  lead  tools/check-lines.mjs: tools/check-lines.mjs: the lead builds nothing (LEDGER 4bw); brief a worker. The lead edits LEDGER.md, HANDOVER.md and docs/briefs only.
  lead  tools/check-lines.mjs: exit 2
  lead  LEDGER.md: exit 0
  lead  docs/briefs/w-x.md: exit 0
  lead  packages/x/src/a.ts: packages/x/src/a.ts: the lead builds nothing (LEDGER 4bw); brief a worker. The lead edits LEDGER.md, HANDOVER.md and docs/briefs only.
  lead  packages/x/src/a.ts: exit 2
  worker tools/a.mjs: exit 0

## 4cy: the real gateway, cap USD 50, ten-dollar calls (no money spent)
ok 1 - 4cy: the gateway refuses the call that passes a USD 50 cap

## 4cv: uncovered fields
# 4cv uncovered fields (10): clinics and aesthetics; beauty and perfume; fashion retail; hotels and hospitality; schools and training; banks and fintech; telecom; e-commerce and supermarkets; B2B and industry; government and semi-government services

## 4cr: pieces checked
25 accounts, 827 pieces each with a report, 555 timed pieces checked for all five aspects

## all U05 tests
ok 1 - 4bu: no manifest, lockfile or source names Apify
ok 2 - 4bw: a lead edit outside LEDGER, HANDOVER, briefs is refused
ok 3 - 4bw: a worker branch, MF_ROLE or a detached head may edit
ok 4 - 4bw: settings.json wires the hook to the guard
ok 5 - 4bw: the hook exits 2 for a lead edit, 0 otherwise
ok 6 - 4cm: no score line is paperwork; the judge brief keeps the bar
ok 7 - 4cn: committed paid generation belongs to INT jobs or client zero
ok 8 - 4cn: the paid-generation gate is closed until the owner opens it
ok 9 - 4cg: no client other than client zero has a committed job
ok 10 - 4cp: taste cites the study; judges and makers cite taste
ok 11 - 4cq: every gap has a route; the gate opens only on proofs
ok 12 - 4cr: every pulled piece has a report; film covers every aspect
ok 13 - 4ct: each account keeps its data, cost log, answers and report
ok 14 - 4cs: the no-fee-comparison lines stay; rubrics do not score price
ok 15 - 4cv: every ledger field is tracked, covered or listed uncovered
ok 16 - 4cy: no proof job is capped over USD 50; the gate stays closed
ok 17 - 4cy: the gateway refuses the call that passes a USD 50 cap
# pass 17
# fail 0
