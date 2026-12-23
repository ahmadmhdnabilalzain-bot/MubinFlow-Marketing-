ROLE: WORKER

Standards: docs/standards/judge-standards.md

# W-GAP-UNIT: build one slice of the open gaps (LEDGER 4vy)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Your slice is in your kickoff message. It names the rows (ids in
org/rival-gaps/<service>.json) or the ledger debt id, the plan
section to follow, and what "done" means for that slice.

## What closing means (owner, LEDGER 4vy)

A gap is closed only when the technique is built, an order can reach
it through the coded flow, and a test plus a free proof (a render,
a capture or a scripted run) shows it working. Reading a rival is
not building. Judging comes later, once everything is merged and
green: do not run judged or paid seats.

## Done when

1. The technique or fix exists in the files the plan section names
   (read any earlier branch it points to first and reuse it).
2. Each test you add fails without your change and passes with it.
3. A free proof is run today and filed under docs/verification/
   with its output (path named in your report).
4. Only the slice's rows move: closed-with-proof with proof paths,
   or stay open with the exact reason in `gap`. Never another row.
5. Tests of the touched packages, tsc --noEmit for them,
   check-lines, `node tools/pool.mjs ingest-check` and
   `node --test tools/rival-gaps.test.mjs`: all pass. A failure that
   also fails on the base is named, not fixed.

## Rules quoted for you

- No real client orders and no end-to-end order runs (4wg).
- No paid model runs and no judged seats; free renders and stubs
  only. No Anthropic API key or batch route (4us).
- Design bans (4sd, 4se, 4sf; docs/standards/ui-bans.md) are never
  weakened, skipped or allow-listed. Make the work comply instead.
- Video only by the two models of 4pa; pictures only Nano Banana 3
  (4pc). No other model.
- No price anywhere (4ro). UAE only (4fq). British spelling. No
  compliance claims. No rival's name, look or branding in the product.
- Workers never call a visual good (4tr).
- New knowledge enters the pool only through ingest (4uv).

## Scope

Only the files the slice and its plan section need, plus the slice's
rows. Never LEDGER.md, HANDOVER.md, docs/briefs, org/ledger-*. No
sub-sessions; contact nobody. If the slice is impossible as written,
stop and report why.

Merge origin/claude/magical-wright-yhgtbn before you start and before
you push. Branch: the one in your kickoff; push there only; no pull
request. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: files, tests,
counts, proof path, rows closed and rows left with the reason.
