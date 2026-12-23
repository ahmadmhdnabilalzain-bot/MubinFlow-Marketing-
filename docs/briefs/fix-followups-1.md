ROLE: WORKER

# FIX-FOLLOWUPS-1: review notes the lead has ruled on (LEDGER 4vd)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Independent reviews (merged; their notes are in
docs/verification/review-signup-intake.txt,
docs/verification/review-social-host.txt and
docs/verification/fix-ads-guard.txt) left these for the lead. The lead
has ruled; apply each with a failing test first, then the minimal fix.

1. packages/signup/src/flow.ts: once a payment page exists for an
   order, a change of tier or period that changes the sum is refused
   with a plain message (the client cancels the open page first). A
   payment on the old page must never be taken and left unrecorded.
2. The engine's marketingDaysLeft (find it under packages/*/src)
   accepts "2026-02-30" because Date.parse is lenient. Accept only real
   calendar dates (round-trip the parsed date).
3. packages/connect-google/src/gads-plan.ts: a plan whose locations
   are not the UAE is refused before any request (4fq).
4. The social study (apps/web social-form-write.ts and the host's
   study queue) starts only once the order is paid: the study spends
   page reads and model calls, so an unpaid order must not queue one.
   The client sees "your page study starts once payment is received"
   (EN and AR keys). A paid order with a filed form queues it at once.
5. connect-snapchat read.ts, write.ts, signin.ts and link.ts iso():
   a clock failure refuses instead of storing a 1970 date, using the
   clockMs()/noClock() helpers the ads guard added.

Out of scope: packages/marketing billing-renewal (FIX-SOCIAL-ORDER),
every ads-*.ts file, host-prod worker.ts, runner-wiring.ts, index.ts.

Done when: each item has a failing-first test now passing; vitest
passes in every touched package (all files), including apps/web;
tsc --noEmit clean; check-lines ok. Live proof (4kg): signup's
scripts/live-period.ts with a re-choice after a page exists; one
unpaid then paid social order showing the study queued only after
payment; outputs to docs/verification/fix-followups-1.txt.

Branch `claude/fix-followups-1`, from `claude/magical-wright-
yhgtbn`; push there only; no pull request. Time limit 75 minutes.
Report by send_message to the lead: per item, test, fix, counts before
and after.
