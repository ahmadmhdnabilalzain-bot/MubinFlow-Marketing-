ROLE: WORKER

# FIX-WEB-TESTS: three apps/web tests that fail on the integration
# branch

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

On `claude/magical-wright-yhgtbn`, apps/web vitest fails three
tests that also fail on the untouched tree (reported by three
workers today):
1. client-numbers: the study page uses toFixed (numbers shown to a
   client must go through the app's number formatting, Arabic digits
   in Arabic).
2. message-keys: "no page has a fixed English title"
   (apps/web/src/app/client/study/page.tsx): move the title into the
   message files, EN and AR.
3. no-mark-paid "allowed four": it flags
   packages/worker-service/src/ads-core.ts and ads-order.ts as writers
   of the paid state. Read the rule the test enforces (only the
   verified Stripe event marks paid, 4qx). If those files really write
   paid, report it to the lead with file and line and do not widen the
   allow-list; if they only read or name the state, make the test's
   match precise so it no longer flags a read, with a test that a real
   write in a new file is still caught.

## Done when

- apps/web vitest (non-e2e files) has 0 failures from these three;
  the files you changed pass; tsc --noEmit clean; check-lines ok.
- docs/verification/fix-web-tests.txt: before and after counts and
  what item 3 found.

## Files

In scope: apps/web/src/app/client/study/**, apps/web message files,
apps/web/tests/{client-numbers,message-keys,no-mark-paid}*.
Out of scope: packages/worker-service/** (report only),
apps/web/src/app/start/ads/**, apps/web/src/app/client/finish/**,
LEDGER.md, HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/fix-web-tests`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 45 minutes.
