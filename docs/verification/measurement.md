# Verification note: measurement pack

Date: 2026-12-06. Branch: `claude/kb-measurement`.

## What was built

A shared pack at `skills/measurement/`: an entry file with router, 17
topic files, `sources.md` (118 sources), and 39 questions with expected
answers in `evals/measurement/questions.md`.

## Coverage map

- KPI dictionary: `kpi-reach-engagement.md`,
  `kpi-traffic-conversion.md`, `kpi-cost-revenue-retention.md`
- Metrics by funnel stage, leading and lagging: `funnel-metrics.md`
- Unit economics: `unit-economics.md`
- UTM convention: `utm-convention.md`
- Naming conventions: `naming-conventions.md`
- Event taxonomy: `event-taxonomy.md`
- Tracking stack: `tracking-stack.md`,
  `server-side-and-dedup.md`
- Attribution: `attribution.md`
- Incrementality: `incrementality.md`
- Test statistics: `test-statistics.md`
- Benchmarks: `benchmarks.md`
- Data-quality checklist: `data-quality-checklist.md`
- Consent and privacy limits: `consent-and-privacy.md`
- Reporting cadence: `reporting-cadence.md`

## Checks

- `node tools/validate-pack.mjs skills/measurement`: all checks pass

- `node tools/check-lines.mjs`: PASS

## Method

Platform and standards facts were read on the publisher's own pages on
2026-12-06 and cited by source id. Statements that could not be
confirmed on a page opened that day carry `[unverified]`; professional
judgement is tagged `[judgment]`. The arithmetic in worked examples was
recomputed with a script.

## What remains

- Statements tagged `[unverified]` need a check against the platform
  page before use with a client.
- The UAE data protection regulator and executive regulations were in
  flux at the time of writing; the compliance pack owns the current
  position.
- Ramadan and Eid dates are astronomical estimates until announced.

## Mastery build (2026-12-10)

Unit: first-party data stack.

- Built: `first-party-data-stack.md` (warehouse decision, UAE hosting,
  CRM routes, Customer Match, Data Manager API, Meta custom audiences,
  list hygiene, clean rooms, Google tag gateway, two worked examples).
- Sources S128 to S154, read on the publishers' pages on 2026-12-10.
- Questions Q42 to Q51 added in `evals/measurement/questions-2.md`.
- Router entry added in `SKILL.md`.

Still to measure: match rate of a first real upload, gateway effect on
counted conversions, and the GA4 behaviour above the export cap.
