ROLE: WORKER

# FIX-SOCIAL-ORDER: the review's order risks, fixed (LEDGER 4vd)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal. An independent review of orders and billing (merged; read
docs/verification/review-orders-billing.txt) listed risks it did not
fix. Each is a real fault for a paying client. For each: a failing
test first, then the minimal fix at the cause.

1. packages/worker-service/src/social-order.ts: after payment the
   record keeps step "payment" and `since` at the wait start, and
   packages/host-prod/src/order-watch.ts closes on `since` after 30
   days. A paid order in progress must never be closed from its
   payment wait date.
2. order-watch close() writes the whole record; the job's save at the
   end of a tick can overwrite closed:true (lost update). Make close a
   compare-and-set (the store's putIfAbsent or a version check), or
   make the job re-read before saving; the closed flag must survive.
3. A second comment or approve on the same piece in one tick is
   dropped with no message. Keep it for the next tick, or answer the
   client that the piece is being revised.
4. A vetted-then-held piece has no release path, so the order never
   delivers. Give it one (released when the hold's reason clears) or
   tell the client and the agency it is held, and why.
5. If show() or the senior check throws midway through makeFirstSet,
   nothing is saved and the next tick pays for makeSet again. Save
   each made piece as it is made so a retry does not remake it.
6. apps/web/src/app/start/ads/actions.ts takes any order id from the
   hidden field. Check the order is one of the signed-in client's own
   orders before any record is written.
7. packages/marketing billing-renewal notice: a failed notify.list
   means a duplicate send; refuse to send when the list fails.

Files: those named, their tests, and test files you add. Out of
scope: packages/worker-service/src/ads-*.ts and host-prod ads files
(other units), every connector package.

Done when: each item fixed with a failing-first test or stated safe
with the reason; vitest passes in worker-service, host-prod,
marketing and apps/web (all files); tsc --noEmit clean; check-lines
ok. Live proof (4kg): one social order through the real machine and
record store: paid, held 31 days in progress (not closed), a double
comment, a held piece released, a crash midway then a retry that makes
nothing twice; outputs to docs/verification/fix-social-order.txt.

Branch `claude/fix-social-order`, from `claude/magical-wright-
yhgtbn`; push there only; no pull request. Time limit 90 minutes.
Report by send_message to the lead: per item, test, fix, counts before
and after.
