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

## Merged 16:40Z

- SOC-17 closed. Code packages/host-prod/src/social-form.ts
  (writeSocialForm, checkSocialForm); apps/web/src/app/start/social
  page.tsx and actions.ts; apps/web/src/server/data/social-form-write.ts.
  Test apps/web/tests/social-form.test.ts. Live
  docs/verification/gu-social-form.txt.
- CAM-28 closed against the scripted door (real accounts wait, 4uo).
  Code packages/connect-x/src/ads-write.ts:xAds and
  packages/connect-pinterest/src/ads-write.ts:pinAds. Tests in each
  package's tests/ads-write.test.ts. Live
  docs/verification/gu-ads-x-pinterest.txt.
- SOC-22 closed. Test packages/host-prod/tests/social-no-reply.test.ts.
  Live docs/verification/gu-soc-guard.txt.
- Follow-ups: "pinterest-ads" in MarketingAdPlatformId; split
  connect-x ads-write.ts (450 lines) and Pinterest (348); the social
  form's once-only write has no compare-and-set; OrderView has no
  service id; Pinterest cannot hold a total, so gu-ads-run pauses at it.
