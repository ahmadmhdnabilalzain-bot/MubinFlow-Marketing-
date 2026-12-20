# Gap row edits waiting for the lead's data merge

Each line: row, new status, code, test, live. Applied by a worker to
`org/workflow-gaps.json`, then `node tools/workflow-gaps.mjs --write`.

- SOC-21 proven; code packages/worker-service/src/social-order.ts:
  storyOf; test packages/worker-service/tests/
  social-order-stories.test.ts; live docs/verification/
  gu-story-reuse.txt.
- SOC-23 proven; code packages/signup/src/period.ts:monthPeriod and
  packages/marketing/src/marketing/services/billing-renewal.ts:
  marketingRenewalNotice; test packages/signup/tests/monthly.test.ts
  and packages/marketing/tests/marketing/billing-monthly.test.ts;
  live docs/verification/gu-monthly-billing.txt.
- CAM-23: the same as SOC-23.
- Follow-ups: the sign-up host must send `{start, month: true}` for
  the social services (choiceFor); goes to gu-ads-wire. The month
  maths is copied in two packages; move to packages/contract.
- CAM-26 proven; code packages/connect-google/src/gads-write.ts:
  createAdsWriter; test packages/connect-google/tests/
  gads-write.test.ts; live docs/verification/gu-ads-google.txt.
  Follow-ups: share sign-in helpers with gads-auth.ts; a host-level
  idempotency ledger before wiring (gu-ads-wire).
