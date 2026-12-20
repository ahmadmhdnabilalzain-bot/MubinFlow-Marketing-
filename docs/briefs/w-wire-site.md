ROLE: WORKER

# W-WIRE-SITE: the website order runs on its own, sign-up to day 30

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

W-LAUNCH-WEBSITE walked the website service end to end
(tests/journeys/website-launch.test.ts, proof
docs/verification/w-launch-website.txt) and found breaks WL-1 to
WL-15 that stand-ins cover. Read that proof's break table first: it
names each file:line. The website service launches on Wednesday, so
the walk must pass with no stand-in left except the judging seats.

## Done when (each with a test; update the walk's "found" lines)

1. WL-1: packages/host-prod/src/order-machines.ts, the website
   machine's paid(p) calls openWebsiteOrder (website-open.ts) before
   applyPayments, with the orders dir from MARKETING_ORDERS_DIR.
2. WL-2: runner-orders.ts applyPayments keeps the verified payment
   when no file holds the order (`continue`).
3. WL-4/WL-5: runner-wiring.ts wires the website makers (the ones
   tools/lib/website-makers.mjs names) through the host model door,
   no Anthropic API key or batch route; the business read is made by
   its maker so `step` no longer refuses "no business read".
4. WL-3: the rival study answers with what it has when the maps
   vendor is off (named gap in the read), never "not connected".
5. WL-6/WL-7: the client picks static or motion on the job page
   (apps/web/src/app/client, EN and AR); the choice is written to the
   order file through a server action. Static never waits for a
   motion maker; motion is offered only when a motion maker is
   joined, otherwise the page says it is not offered yet.
6. WL-8: tools/visual-flow.mjs build/pick/motion refuse with a named
   reason under a hold, never throw; a job is never killed by a hold.
7. WL-10/WL-11: the client's approval and hand-over choice reach the
   order file; the build is filed with --doc so the change chat sees
   it.
8. WL-13: a step runs site_check and the cold review on the client's
   build before delivery, and delivery reads their records.
9. WL-14/WL-15: scheduler-wiring facts() sends o.jobNumber; the 24h
   reminder, the 7-day question and the 30-day close queue and fire
   in the walk; the port keys orders client/job.
10. WL-0 decision: no website form page; the intake chat and signed
    brief are the form. Assert it in the walk.
11. The walk passes in EN and AR with the stand-ins removed except
    the director and picture-judging seats (held, 4sm/4oj/4ok: keep
    `judgedBy` stand-ins and say so). Filed run in
    docs/verification/w-wire-site.txt.
12. Tests of touched packages, tsc --noEmit for them, check-lines,
    `node tools/pool.mjs ingest-check`: all pass. Failures that also
    fail on the base are named, not fixed.

## Out of scope

- WL-12 and the Arabic gate of groups `order` and `ads`: W-ARABIC-GATE.
- packages/signup supplier (FIX-LOGO-LAUNCH).
- tools/pre-make.test.mjs, website-steps.test.mjs pins (W-OWN-SITE-3).
- LEDGER.md, HANDOVER.md, docs/briefs.
- No sub-sessions; contact nobody; no spend above USD 3 of live asks.

Merge origin/claude/magical-wright-yhgtbn before you start and before
you push. Branch `claude/w-wire-site`; push there only; no pull
request. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: each item
file:line, tests, counts, what is still a stand-in.
