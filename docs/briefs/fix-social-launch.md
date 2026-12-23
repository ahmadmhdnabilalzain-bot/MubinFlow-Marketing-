ROLE: WORKER

# FIX-SOCIAL-LAUNCH: the four breaks the social launch walk found

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

W-LAUNCH-SOCIAL (docs/verification/w-launch-social.txt) walked a paying
client end to end and found that no post would leave for a real client.
The launch is all services but ugc-photo-video (LEDGER 4vi).

## The lead's rulings; each with a failing test first

1. SOC-L3 (blocker): a verified payment of a social package order
   writes the plan-approval record the run-budget gate reads
   (packages/marketing/src/marketing/services/pay-period.ts:15-22,
   schedule-doors.ts maySpend). The package and its price are what the
   client approved and paid; write it at the verified payment, once,
   naming the payment event; never on an unpaid order.
2. SOC-L4: every Zernio send that succeeds writes the store `post`
   record the figures readers need (figures-jobs.ts:180-200), so the
   1h, 24h, 72h and 7-day figures are read.
3. SOC-L5: a runner step sends the renewal notice
   (marketingRenewalNotice) 7 days before the period ends, once a
   period, to the order's client account (the order's owner, not a
   blank owner).
4. SOC-L2: openScheduling (worker-service/src/schedule-machine.ts:28-
   32, caller host-prod/src/order-machines.ts:112) uses the order's own
   period (start and 31 days, 4uo), not payment day plus 30.

Then change tests/journeys/social-launch.test.ts so it no longer
stands in "order is paid" or the figures: the real path runs.

## Done when

The four tests and the journey pass (EN and AR, both packages); vitest
of every touched package and tsc clean; check-lines ok;
docs/verification/fix-social-launch.txt with the walk's output.

## Files

In scope: the files named above, worker-service social-*.ts and
schedule-*.ts, host-prod social-*.ts, schedule-*.ts, order-machines.ts,
figures-jobs.ts, packages/marketing pay-period.ts and the renewal
notice, tests/journeys/social-launch.test.ts. Out of scope: ads-*,
search-*, index.ts files (ask the lead for an export), LEDGER.md,
HANDOVER.md, docs/briefs, prices.

## Branch and report

Branch `claude/fix-social-launch`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 2 hours. Report: each item, outputs.
