# Verification note: zernio

A neutral record of what was built and checked. Pack version:
2026-12-13.

## What was built

A shared knowledge pack `skills/zernio/`: a router (`SKILL.md`), 23
topic, playbook and example files, `sources.md` (36 primary
sources from docs.zernio.com, retrieved 2026-12-13) and a checker
`scripts/check-zernio-plan.mjs` with its tests. Exam questions in
`evals/zernio/questions.md` (36 questions, 12 at expert depth). The
pack's entry is in `org/packs.json`. Router lines were added to the
social media manager, community manager and account manager.

## Coverage map

- Account model, keys, addresses: `account-model.md`.
- Connect flow, scopes, posting-only and read-only access:
  `connect-flow.md`, `scopes-and-access.md`, `connect-per-platform.md`.
- The post request, media and per-platform rules:
  `posting-request.md`, `media-and-uploads.md`, the platform files,
  `captions-and-first-comment.md`.
- Scheduling, queues and Asia/Dubai time: `scheduling-and-queues.md`,
  `time-zones-gulf.md`.
- Limits, errors, retries, webhooks: `rate-limits-and-caps.md`,
  `errors-and-retries.md`, `webhooks.md`.
- Analytics, price and the native-app gaps: `analytics.md`,
  `pricing-and-cost.md`, `limits-against-native.md`.
- Methods and the playbook: `advanced-methods.md`,
  `playbook-schedule-a-month.md`, two example files.

## Checks run

`node tools/validate-pack.mjs skills/zernio`, `node
tools/check-lines.mjs`, the checker's tests and
`tools/landed-zernio.test.mjs`.

## Not read

Pages not opened are not cited: the OAuth scopes page, the multi-tenant
guides, the full v2 error list and the per-endpoint reference. They
are the first to read when a call outside this pack is needed.
