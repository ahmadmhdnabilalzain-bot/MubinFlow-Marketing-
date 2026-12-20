ROLE: WORKER

# FIX-LEDGER-GATE: owner records do not trip the ingest gate

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

`node tools/pool.mjs ingest-check` (run by `npm run pool:ing` in CI,
job "quick") fails with "LEDGER.md: changed outside an ingest" every
time the lead appends an owner rule to LEDGER.md. LEDGER.md is the
owner's record, not knowledge injected by a worker; it already has its
own guard (tools/ledger-map.test.mjs, test 4mx, and
docs/ledger/rules-in-force.md generated from it by `npm run gen`).
Ingesting LEDGER.md is wrong: a dry run of
`pool.mjs ingest LEDGER.md --service common --segment rules` is
refused (audit checks 2 and 4 rise).

Fix: the ingest gate accepts a change to LEDGER.md and to the files
generated from it (docs/ledger/rules-in-force.md and any other file
`npm run gen` writes from LEDGER.md that is a pool source) when, and
only when, the generated files are current with LEDGER.md (the same
test audit check 6 uses). A stale generated file must still fail, with
a message naming `npm run gen`. Every other pool source keeps today's
rule: baseline or ingest record, else fail.

## Done when

- `node tools/pool.mjs ingest-check` passes on the current branch.
- New tests in tools/ (node --test) show: LEDGER.md changed and
  generated files current: pass; LEDGER.md changed and rules-in-force
  stale: fail naming `npm run gen`; an ordinary pool file changed
  without ingest: still fails.
- `node --test tools/pool-*.test.mjs` all pass; check-lines ok.
- Live proof (4kg): on a scratch copy, append a fake ledger line, run
  `npm run gen` then ingest-check (pass), then revert the gen output
  and run ingest-check (fail). File the output in
  docs/verification/fix-ledger-gate.txt.

## Files

In scope: tools/lib/pool-ingest-check.mjs, its tests, a new test file,
docs/verification/fix-ledger-gate.txt. Out of scope: LEDGER.md,
HANDOVER.md, every other file. Do not change org/pool-baseline.json by
hand.

## Branch and report

Branch `claude/fix-ledger-gate`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 40 minutes. Report: files changed, test outputs,
the proof lines.
