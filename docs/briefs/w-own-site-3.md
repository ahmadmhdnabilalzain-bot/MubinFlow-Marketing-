ROLE: WORKER

# W-OWN-SITE-3: our own website's concept previews, made and judged

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner's first case study is the upgrade of our own website, order
`mubinflow-ae-site` (LEDGER 4vi; judging allowed for this order by
4pq). The pool is done, so the visual work resumes through the coded
flow only (4lc): the order, its lifecycle, the step loop, the flow
tools. No hand-written prompt or side script makes or judges anything.

## Where it stopped

lab/w-site-mubinflow/preview/run3.txt: all five concepts held because
the floor judge could not capture three floor sites: every capture
failed with "page.evaluate: ReferenceError" (likely a helper name the
TypeScript loader injects into the function passed to page.evaluate).

## Goal

1. Fix the capture at its cause (tools/capture.mjs and what it calls),
   with a test that the floor capture of a local fixture page works
   under the same loader the run uses.
2. Run the order's preflight, then the concept-preview step through
   the same command that wrote run3.txt (tools/concept-preview-run.
   test.mjs and tools/lib/preview-run.mjs show it). Nano Banana 3 via
   fal (the key is on the environment), the creative director's seat
   judges (seat calls only, no Anthropic API key, 4us).
3. Repeat the step loop as the flow allows (rejected concepts go back
   with the judge's reasons, 4kz, 4lb) until five concepts pass the
   creative director, or the spend reaches USD 30 for this unit (hard
   stop; 4la records every paid call).
4. Do not call any visual good yourself (4tr): report the judge's
   marks and reasons only.

## Done when

The capture test passes; the run files (run4.txt and on) are in
lab/w-site-mubinflow/preview/; jobs/mubinflow-ae-site/docs/
concept-preview.json is written by the flow; docs/verification/
w-own-site-3.txt lists each concept, the judge's mark and reasons, the
picture paths, and the spend. check-lines ok.

## Files

In scope: tools/capture.mjs and its helpers, tools/lib/preview-*.mjs
and floor-gate (fixes only, with tests), lab/w-site-mubinflow/**,
jobs/mubinflow-ae-site/**. Out of scope: the judge's standards and the
pool (report only), apps/web, LEDGER.md, HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/w-own-site-3`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 3 hours. Report: the fix, the concepts with marks
and picture paths, spend.
