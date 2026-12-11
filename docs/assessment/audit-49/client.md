# Audit 49: the client group

Round 49, group `client`: account manager, client onboarding, managing
director, operations manager, project manager, costing analyst. Base
`claude/r48-base`. Sizes: S under a day, M a few days, L a week or
more, or needs an account or a key. No claim of compliance or of
mastery is made; a row is `built` only when its proof ran today with
its pass line read from the output (the matrix rule).

## Checks run (all keyless, no live account)

- Engine marketing suite: 129 files, 2568 tests, pass.
- Marketing package suite: 146 files, 1760 tests, pass.
- Also pass: intake-reader 14 (1 live skipped), signup 21, reader-panel
  15, arabic-check 32 (20 skipped: browser, OCR), field-library 24,
  watch 23, queue 34 (2 skipped), runner 43 (1 skipped), pay-telr 28
  (1 skipped), listening 18, `tools/run-costs.test.mjs` 2.
- Pilot suite: 26 files, 69 tests, pass. Pay-stripe 9 (1 skipped).
- Every file a matrix names exists (checked by script).
- `node tools/check-lines.mjs` passes; `npm run gen` leaves no diff
  beyond the six matrices.

## Counts before and after

| Agent | Before (B / P / N) | After (B / P / N) | Rows |
|---|---|---|---|
| Account manager | 1 / 7 / 1 | 2 / 10 / 1 | 9 to 13 |
| Client onboarding | 3 / 5 / 1 | 3 / 9 / 0 | 9 to 12 |
| Managing director | 1 / 7 / 1 | 1 / 10 / 1 | 9 to 12 |
| Operations manager | 3 / 6 / 1 | 3 / 10 / 0 | 10 to 13 |
| Project manager | 3 / 5 / 1 | 3 / 8 / 0 | 9 to 11 |
| Costing analyst | 4 / 5 / 0 | 4 / 7 / 1 | 9 to 12 |
| Total | 15 / 35 / 5 | 16 / 54 / 3 | 55 to 73 |

B built, P partly built, N not built.

Moves: one row down (K04 built to partly: retries are not a line in
any code or test). Four rows up from not built to partly built (AM09,
CO09, PM09, OM10) because code now exists that the matrices did not
know. Eighteen rows added (14 partly, 2 built, 2 not built). No
`built` row was found to be unproven except K04; the others were read
against their pass lines and their named tests ran and passed.

## What the matrices missed (code newer than the matrices)

- `agency-flow`, `agency-load`, `agency-items`, `agency-stats`,
  `agency-check`, `agency-diff` (engine): flow figures, utilisation and
  a check of written ops-review and scorecard figures. Moves OM01, OM02,
  PM09, MD03.
- `reader-panel` and `arabic-check`: three blind readers on recorded
  answers; machine Arabic checks. Moves AM09, CO09, MD09 up.
- `signup`, `pay-telr`, `pay-stripe`, `field-library`, `watch`,
  `queue`, `runner`: whole flows with no row. Added as new rows.
- `marketingUsdToFils` (plan-size) and the meter: conversion and
  actual cost per call exist. Corrects K07 and K08.
- Silence approval and the daily digest: rows AM10 and PM10.

## Cross-cutting: what blocks a real client first

1. The engine's rules are not agent tools. The agents have 22 tools
   (`packages/contract/src/marketing-tools.ts`); none prices, changes
   scope, schedules, reads margin, flow or load, or checks a plan.
   These functions are called by no code outside the engine source and
   its tests: `marketingChangeOrderPrice`, `marketingCheckProjectPlan`,
   `rightsGate`, `marketingBriefRoute`, `spendWatch`,
   `marketingRateTable`, `marketingMargins`, `marketingFlowFigures`,
   `marketingCheckOpsReview`, `marketingPreflightRun`. A passing test is
   therefore not a client result. L.
2. Nothing ran on a live account: no payment (Telr, Stripe), no
   platform link (14 `connect-*`), no model, no live price page. Every
   proof is on fakes or recorded answers. L, needs the owner's
   accounts and the key (4eg).
3. The packs speak of people. `client-onboarding/tools.md` says the
   product has no call or meeting, yet `kickoff-meeting.md` is headed
   "a person runs it"; the incident playbook gives authorities to a
   person with counsel. Under 4er an agent reads the pack and may
   promise what the product cannot do. S per pack, M across the group.
4. No offboarding, cancellation, export or erasure (AM13, OM13). A
   client who leaves, or asks for their data, finds nothing. M to L.
5. No scored wording run anywhere (AM04, AM05, AM06, AM08, MD08):
   every sum is proven, every sentence the client reads is not. The
   automated reader exists (`reader-panel`); it needs the key. M.

## Account manager

Today it can: turn a request into routed brief fields (code), fix the
scope and counts from ticks and budget (built), price a change order
(code, not reachable), count rounds, score account health, let silence
approve a piece inside its rule (built), split an invoice and read
payment states, and check a plan against the Gulf calendar.

Missing, ranked by how far it stops a real client:

1. Client wording unscored: update, report, feedback translation,
   escalation, bilingual memo (AM04 to AM06, AM09). Needs the panel run
   live and rubrics for tone. `evals/account-manager/`. M.
2. The change-order and brief-route code has no caller
   (`proposal-change.ts`, `brief-routes.ts`). Add tools. M.
3. No offboarding or pause (AM13). Playbook, close check, access
   revoked record. `skills/account-manager/`, `packages/engine`. M.
4. Response time and mood are measured by nothing (AM07); renewal and
   upsell have no case run. Needs message timestamps from the inbox
   port. M.
5. Payment chase wording and the day-15 link to health (AM11). S.
6. Stakeholder map and negotiation: technique only, no run (AM08). M.
7. The calendar check is not a tool (AM12). S.

## Client onboarding

Today it can: find open brief fields and ask one question with the
rest as boxes (built), read a PDF, sheet or text file with the file and
page of every field (built), screen a regulated or prohibited sector in
two languages (built), run sign-up, terms and a hosted payment on fakes,
read a licence picture on recorded answers, build the field record and
phase-1 targets from recorded data.

Missing, ranked:

1. No live payment, link or read (CO06, CO07, CO10, CO11). Needs
   accounts. `packages/signup`, `packages/pay-telr`, `connect-*`. L.
2. Pack describes calls and a signed contract the product does not
   have (CO08). Rewrite kickoff and hand-off to the on-screen flow.
   `skills/client-onboarding/playbooks/`. M.
3. No Arabic intake run end to end (CO09); the panel is built and
   waits for the key. M.
4. Goal and ceiling note, access checklist, qualification: no scored
   run, no real enquiry set (CO01, CO05, CO06). M.
5. Licence and TRN are read, never matched to a register (CO12). M.
6. Rivals carry no handle from the places source, so their own figures
   are read only by hand-fed handle (CO11). `packages/field-library`. M.
7. A scanned page or picture needs the model; its live test is
   skipped (CO03, CO12). S once the key is set.

## Managing director

Today it can: price from a sheet with a floor and refuse a quote under
it, show margin by piece, client and agency, take a document through
sign-off and return, route what needs the owner, compute month
position, invoice split and provider funding need.

Missing, ranked:

1. No six-week cash forecast or receivables view (MD07). Parts exist
   (`money-views.ts`, `funding.ts`). `packages/engine`. L.
2. Margin, flow and load are computed but not given to the agent, and
   `agency-check` is not run on the scorecard it writes (MD03).
   `packages/contract`, `packages/runner`. M.
3. Proposal and pricing have no blind-reader run or comparison with a
   leading agency (MD01, MD04, MD05). M.
4. No check that an invoice carries every UAE tax-invoice field, and no
   e-invoice output (MD12). `signup/src/invoice.ts`. M.
5. The pack's owner-decision list is not compared with the code's
   routes (MD10). S.
6. Gulf register of a client note has no scored run (MD09). M.

## Operations manager

Today it can: read spend against plan and raise alarms (built), keep
a gate at each hand-off (built), hold unknown rights (built), compute
lead and cycle time, throughput, rework and release queue age from the
task log, compute each agent's load and flag above 80 percent, watch
the queue and vendors with one alert per cause.

Missing, ranked:

1. No agent tool for any of the flow, load, margin or watch code
   (OM01, OM02, OM10, OM11). `packages/contract/src/marketing-tools.ts`.
   M.
2. No constraint is named from the log; no before and after (OM02).
   `agency-flow.ts` is the base. M.
3. No retention, export or erasure code or schedule (OM13). L.
4. Tool and licence cost across accounts is not read (OM10);
   `tools/run-costs.mjs` reads run cost only. M.
5. No incident drill, no questionnaire reader trial (OM08, OM09). M.
6. `agency-load.ts` has no test file of its own (OM01). S.
7. Fallback per provider is not checked by any tool (OM12). S.

## Project manager

Today it can: schedule from a task graph and the Gulf working calendar
and name a wrong date, path or capacity (built), move a task through
every state with signer rules (built), count Ramadan and Eid days per
market (built), run agents' meeting rounds and make tasks from them,
send a daily digest of overdue and at-risk tasks, queue work inside
client budgets and provider limits.

Missing, ranked:

1. No dated chase ladder to the client for late input, and the digest
   goes to the owner only (PM06, PM10). `packages/watch`. M.
2. On-time against the promised date, cost against plan and estimate
   against actual are not computed; no rule is written from a miss
   (PM01, PM09). `agency-flow.ts`. M.
3. Meeting tasks are shown with an owner, not with a date (PM07). S.
4. Cross-document figures are compared only for the ops review and the
   scorecard; other documents are read by the agent (PM08). M.
5. Batch load at the aim of 50 clients a day is neither estimated nor
   tried (PM11). L.
6. The schedule code does not read the queue (PM11). M.

## Costing analyst

Today it can: price at five times provider cost in whole fils and
refuse a piece with no cost (built), refuse a stale or unknown rate
(built), spread shared cost to the fil (built), compute a client's
tier month and 5 percent VAT (built), convert dollars to fils once with
half-up rounding, and record each paid call in dirhams.

Missing, ranked:

1. Rates are typed in; no price page is read and compared with the
   provider's own estimate (K03, K07, K11). `packages/web-read`. M.
2. Retries and reject rate are not costed as a line (K04). A client
   quoted without them is quoted low. `cost-parts.ts`. S.
3. Estimate against actual is not compared; the 10 percent flag is
   missing (K08). `tools/run-costs.mjs`, `meter-position.ts`. M.
4. The package cost sheet is filled by hand (K06). M.
5. No Gulf price benchmark (K12). M.
6. The margin function is not offered to the agent (K09). S.

## The ten gaps that most stop a real client

1. Engine rules are not agent tools; ten are reached only by tests. L.
2. No proof on a live account: payment, platform link, model, price
   page. L (owner's accounts and key).
3. Packs describe calls, meetings and people that the product has not.
   M across six packs.
4. No offboarding, export or erasure (AM13, OM13). M to L.
5. No scored run of any client-facing wording, Arabic included. M
   (needs the key).
6. Retries and rejects are missing from the cost of a quote (K04). S.
7. No dated chase to the client for late input (PM06). M.
8. No six-week cash view for the agency (MD07). L.
9. Estimates and promises are not set against actuals (PM01, PM09,
   K08). M.
10. Written figures are not checked by `agency-check` in a run
    (MD03, AM05). M.

## For the lead

`CLAUDE.md` keeps review notes that describe weaknesses out of pushed
files; the brief asks for this file. Decide before it reaches `main`.
