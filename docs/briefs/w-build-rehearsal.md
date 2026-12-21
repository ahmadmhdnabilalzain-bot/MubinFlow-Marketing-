ROLE: WORKER

# W-BUILD-REHEARSAL: prove the website build path after a concept pick

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner will pick one of five written concepts for our own site
(order `mubinflow-ae-site`). Then the coded flow must run straight
through (4xm): pictures, design, build, hard checks, owner review,
with a live progress bar in the client app, target 30 to 60 minutes.
No one has proved that path since this week's rule changes (4xe, 4xl,
4xm, 4xr-4xu). Find what is broken now, before the owner waits on it.

## Goal

1. Map the path from `visual-flow go <order> --concept <id>` (owner
   pick, tools/lib/owner-pick.mjs) to a built site: every step the
   flow runs, in order, with the file that runs it. File the map in
   docs/verification/w-build-rehearsal.txt.
2. Rehearse it on a FIXTURE copy of an order (never the live order
   in jobs/mubinflow-ae-site, never jobs/ of a real client): model
   steps as recorded stand-ins (4sm), picture steps with placeholder
   images, no paid call of any kind (no fal, no Claude seat calls).
   Use the flow's own rehearsal or dry-run modes where they exist.
3. Check, with a test for each that fails today if it is broken:
   - the pick starts the build at once, no clock wait (4xm);
   - the client app's build progress bar reads current step, steps
     done and time left from measured step times (4xm), not days;
   - judgeBy "owner" holds through the build: no floor judge or
     judged mark is called, and the order stops at the owner (4xe);
   - the hard checks run on the built site: 4sd bans, dead links,
     covered or unclickable controls, console errors, accessibility,
     speed (site-qa);
   - the Arabic headlines must be approved by the Arabic editor
     (Claude only, 4mn) before the build starts.
4. Fix what is broken at its cause, each with its test. A piece that
   does not exist yet (for example the progress bar) is reported with
   its size, not built, unless it is under about 100 lines.

## Out of scope

jobs/mubinflow-ae-site/**, spend/, lab/w-site-mubinflow/**,
tools/lib/make-concept*, concept-*, tools/render-concepts-written.mjs
(another worker owns them). apps/web test fixtures another worker is
fixing: if a failure is there, report it. LEDGER.md, HANDOVER.md.

## Checks

The tests you add or touch; at the end `node --test tools/*.test.mjs`
(summary only), vitest in each touched package, `npm run typecheck`
if you touch TypeScript, `node tools/check-lines.mjs`. The rehearsal
run itself is the live proof (4kg): file its output.

## Branch and report

Branch `claude/w-build-rehearsal` from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Push at least every 30 minutes. Time limit 2 hours. Stop and
report when blocked; no loop on one failure more than twice.

Report: docs/verification/w-build-rehearsal.txt (path map, what was
broken, fixes and tests, what is missing and its size), then
send_message it to the lead session
`session_01VEtrwk35GCShxK7z6Jiygu`.
