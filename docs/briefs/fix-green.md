ROLE: WORKER

# FIX-GREEN: every suite, typecheck and npm run check green

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner wants zero bugs before launch (LEDGER 4vi): nothing merged
stays red. These are the reds on the integration branch now.

## Goal, each with a failing test first where it is a bug

1. packages/worker-service tests/ads-preflight.test.ts "runs through
   the order step: ranked before the client acts" gets [] creatives:
   the order step no longer runs the preflight after the ads wiring
   merged. Find the cause (the order step or the preview port wiring)
   and fix it at its cause; the test's expectation is right.
2. `pnpm -r typecheck` is clean: connect-snapchat
   tests/review-clock.test.ts(81) and host-prod tests/
   ads-accounts.test.ts, and any other error it prints.
3. apps/web tests/no-mark-paid.test.ts: lead's ruling. site-shop
   orders.ts confirmPayment marks the client's own shop order paid from
   the shop's pay door: add it to the allowed writers with a comment.
   worker-service ads-order.ts openAdsOrder writes a paid record: it
   may only be reached from the verified-payment starter; make it take
   the verified payment event (or its record) as its proof, refuse
   without one, and add it to the allowed list on that basis, with a
   test that a call without proof writes nothing.
4. apps/web concept preview tile route
   (src/app/client/preview/[job]/tile/route.ts) imports
   PREVIEW_TOKEN_HEADER from a "use client" file, so the route returns
   500. Move the constant to a plain module both import; a test that
   the route answers 401 without a token and 200 with one.
5. `npm run check` exits 0. It stops at "spend check: 82 usage
   line(s) have no spend line" (lab/pool-exam files): the exam runner
   must write the spend line with each usage line; backfill the 82 from
   their usage lines with a one-off script you delete after.
6. host-prod social-ports.test.ts: if any test is date-dependent, pin
   its clock.

## Done when

Each item passes; the full vitest run of every package you touched,
`pnpm -r typecheck`, `npm run check` and check-lines are green;
docs/verification/fix-green.txt lists each item, the failing-first
test and the output.

## Files

In scope: the files named above and their tests, tools/lib/pool-exam-
run.mjs (spend line only), apps/web no-mark-paid allow list. Out of
scope: social-*.ts in worker-service and host-prod (FIX-SOCIAL-LAUNCH),
ads-run, ads-replies, ads-reply-rules, connect-zernio (FIX-ADS-
DECISIONS), pool-exam-mark.mjs (FIX-EXAM-2), LEDGER.md, HANDOVER.md,
docs/briefs.

## Branch and report

Branch `claude/fix-green`, from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 2 hours. Report: each
item's cause and fix, outputs.
