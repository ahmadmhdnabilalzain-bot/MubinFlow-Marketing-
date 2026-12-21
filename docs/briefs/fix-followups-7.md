ROLE: WORKER

# FIX-FOLLOWUPS-7: findings from the Arabic, debt and SEO units

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Each item: a failing test first, then the fix, then the test passes.
An item you cannot prove with a test: say why in the report.

1. Language follows the gate. packages/site-booking message() (and the
   blog and shop pages) set lang "ar" and dir "rtl" while the text is
   English before the gate passes, so an English email reads right to
   left. lang and dir must follow whether the group is shown in Arabic
   (clientGroupShown or the store's gated list), everywhere a client
   text is shown. Find every such place with a scan; test each.
2. Demo text is not client text. Add to tools/lib/arabic-scope.mjs the
   rule that packages/page-templates, packages/proof-*/src and the four
   ui-library sample files (SAMPLE_FILES in
   tools/arabic-site-samples.test.mjs) are invented demo sites no
   client page reads, citing that test; proof-clinic/validate.ts is
   digit matching. Regenerate docs/verification/arabic-gate-queue.md
   (`node tools/arabic-queue.mjs`). Section C must then list only text
   a client can see.
3. SEO fix route. packages/host-prod exports proposeForOrder and
   fixDoor (search-reach.ts) but nothing in the runner calls them. Add
   the order step and the client-facing route: the client sees the
   change set, says yes in the app, then applyFix runs; no write before
   the yes; rollback offered. Journey test in English and Arabic.
4. Meter (LEDGER 4i): nothing in production calls meter.startAttempt,
   and toolhost-render-ledger sets rightSize equal to asked with no
   destinations; no connector record carries an output ceiling. Wire
   startAttempt into the production call path and give each connector
   record its output ceiling, with tests.
5. Finished gate (LEDGER 4ae): the blur and depth-of-field gate exists
   in studio validate and render behind --finished, but the delivery
   route in media-studio route-composition does not use it. Make the
   delivery route run it; fix the shipped sample compositions that fail
   it, or mark them not deliverable with a reason; test it.
6. KTX2 (lead ruling): keep the Meshopt-only path FIX-FOLLOWUPS-6 built;
   'unsafe-eval' stays banned on every page. State in the ktx2-model
   block's catalogue note that KTX2 textures fall back to the plain
   copy, through `node tools/pool.mjs ingest` (never by hand).

Done when every item is fixed with a passing test, or reported as not
provable with the reason. Run the touched suites (vitest for touched
packages), `node --test tools/arabic*.test.mjs`, `node
tools/check-lines.mjs`, `node tools/build-pool.mjs --check` and `node
tools/pool.mjs ingest-check`. No paid model call. Branch
`claude/fix-followups-7`; merge origin/claude/magical-wright-yhgtbn
first and before you push; push there only; no pull request. Never
LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions. Time limit 120
minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with send_message.
