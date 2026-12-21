ROLE: WORKER

# W-OWN-SITE-4: the five written concepts for mubinflow.ae, to the owner

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner is waiting for five written concepts for our own website
(order `mubinflow-ae-site`). W-OWN-SITE-3 stopped when the old account
ran out. Its last run (attempt 11, log
`lab/w-site-mubinflow/preview/concept-make11.txt`, reasons
`jobs/mubinflow-ae-site/runs/website-concept-refusal.txt`) was
refused by the flow's own gates. You finish it through the coded flow
(4lc): no hand-written concept, no hand-written approval record.

## What the refusal shows (lead's reading; confirm in code)

- Reasons 15-19: the creative director named a sector pattern that is
  not in the gate's list (suite-first, industry-led, product-catalogue,
  proof-wall, authority-badge, ai-front-door). The agent said "the
  order's sector-pattern list wasn't in the material given". That is a
  wiring fault: the gate checks a list the step never shows the agent.
- Reasons 6-10: no language switch, though the signed brief has
  English and Arabic. Check the step's instructions carry that rule.
- Reasons 11-14: concepts rest on one product (4xr, 4xs).
- Reason 1: council-4's logo change (ink to paper wordmark, for
  contrast) was not listed in `corrections`.
- Reasons 2-5: council-6 (rejected) fields differ from the council's.

## Goal

1. Root cause first. For every gate the website-concept step applies,
   the step's instructions or inputs must state the rule and any list
   it checks against (sector patterns, language switch, whole offer,
   corrections format). Find where the step's input is built
   (tools/lib/make-concept*.mjs, concept-*.mjs, brief-coverage.mjs,
   fresh-eyes.mjs) and feed what is missing. Add a test that fails if
   a gate checks a list the step's input does not carry.
2. Record the fault in `org/mistakes-of-agents.json` (next am-id) with
   its fix and a test titled with that id (4pt).
3. Resume, do not rerun (4xx): run website-concept with `--resume`
   through `tools/visual-flow.mjs` (same command as concept-make11),
   so parts that passed are kept and only faulty fields are repaired.
   A blind rerun of the whole step is refused.
4. The creative director's sign-off goes through the coded seat path.
   If none exists, build the smallest one with a test (W-OWN-SITE-3
   found a hand-written record is refused by the harness; that is
   correct).
5. Render `jobs/mubinflow-ae-site/docs/concepts-written.md` from the
   filed concept record with a tool (not by hand): per concept its
   name, idea, the sector pattern it builds on, what the first screen
   shows, page order, how every product in the signed brief appears,
   and motion and 3D in words. English; any Arabic headline as text.
   No "AI", no compliance or certification claim.
6. Stop there: no picture, preview or 3D (4xu). judgeBy stays "owner":
   no floor judge, no judged mark (4xe, 4xl).

Spend: no cap stops the run (4xx); check order.json and `spend` carry
no cap (remove a leftover `--cap 70`). Every paid call is logged.
Report spend per call group.

## Checks

The narrow tests you touch while working; at the end
`node --test tools/*.test.mjs` (summary only), `node tools/check-lines.mjs`,
and the regenerate set if you touch LEDGER-derived files (you should
not). The live run itself is the proof (4kg); file its log as
`lab/w-site-mubinflow/preview/concept-make12.txt` (next number).

## Files

In scope: tools/lib/make-concept*.mjs, tools/lib/concept-*.mjs,
tools/lib/brief-coverage.mjs, tools/lib/fresh-eyes.mjs,
tools/lib/owner-pick.mjs, tools/visual-flow*.mjs (fixes only, with
tests), org/mistakes-of-agents.json, lab/w-site-mubinflow/**,
jobs/mubinflow-ae-site/**, spend/. Out of scope: LEDGER.md,
HANDOVER.md, apps/web, the pool, judge standards (report only).

## Branch and report

Branch `claude/w-own-site-3` (continue it; fetch it first). Push
there only; no pull request. Push at least every 30 minutes (4uw).
Time limit 2 hours. When blocked, stop and report; do not loop on one
failure more than twice.

Report: file `docs/verification/w-own-site-4.txt` on the branch
(root cause, fix, tests, run log path, the concepts file path, spend,
what is open), then send it by send_message to the lead session
`session_01VEtrwk35GCShxK7z6Jiygu`. Send a short progress message the
moment concepts-written.md is filed.
