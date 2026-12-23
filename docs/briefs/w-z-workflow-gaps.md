ROLE: WORKER

# W-Z: the workflow gap list and journey tests (LEDGER 4sy)

Branch: claude/w-z-workflow, cut from origin/claude/keen-hawking-l3f8cw.
Push only there. No pull request. Time limit: 4 hours; report
progress to the lead every hour. Lead session:
session_01CnH9worjd2ZkRvrkfhLwFb (send_message).

## Goal

Owner: "make sure the workflow has no gaps cause i am expecting 0
bugs". Find every gap in every service's journey and prove each step.

## Done when

1. `org/workflow-gaps.json`: one row per step per journey. Journeys:
   website, logo (with cards, signatures, stamps), social content,
   SEO/GEO, social campaigns and scheduling (the five launch
   services), plus support, the owner's dashboard and mubinflow.ae.
   Steps: sign-up, service chat, brief, read-back and the client's
   confirm, payment (Stripe, verified event), concepts at once after
   payment, the 5-minute pick lock, making, senior approval, previews
   by email, 48 h reminder and auto-approval, one free revision,
   delivery and the zip with guides, after-sale and support, 7-day
   silence email. Row: id, journey, step, code (file:function), test
   (file:name), live (filed run path or null), unit, status (open,
   proven), gap (text or list of lines). Build it by reading the
   code, the ledger (4r*-4sx) and docs/flow-map; do not guess: a step
   with no code found is an open row saying so.
2. `tools/workflow-gaps.mjs` + test: validates rows (paths exist,
   tests exist by name, proven needs a live path), prints counts per
   journey, regenerates docs/plan/workflow-gaps.md; test fails if the
   index is stale. Wired into `npm run check` as a report (not a
   gate yet; the lead turns it into a gate when rows are closed).
3. One end-to-end journey test per launch service under
   `tests/journeys/<service>.test.ts` (or the repo's e2e home), that
   drives the real code from sign-up to delivery on a fake clock in
   EN and AR, with stand-ins only for outside services (Stripe
   signed test events, mail port, fal recorded responses) and the
   judging hold respected (stops at "ready to judge" where judging
   is held, and says so). A journey that cannot run end to end today
   fails with the first missing step named: do not skip it, mark it
   with the open row id.
4. Live run (4kg): run all journeys and the gap tool, file the
   output at docs/verification/w-z-journeys.txt.

## Out of scope

Fixing gaps in other units' files: list them with the owning unit
(see `org/acceptance/` and docs/briefs for who owns what). LEDGER.md,
HANDOVER.md, org/ledger-*.

## Checks

- node tools/check-lines.mjs
- node --test tools/workflow-gaps.test.mjs tools/done-gate.test.mjs
- the journey tests

## Report (LEDGER 4st)

Counts per journey (open, proven), the first missing step of each
journey, every gap with its owning unit, commands and filed outputs.
