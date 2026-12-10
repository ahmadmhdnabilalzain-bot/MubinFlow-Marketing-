# Code coverage, unit CC4: agency running (agents)

P = `packages/`. File names omit `.ts`, tests omit `.test.ts`.
`C/art-x` is `C/marketing-art-x.ts`.
Brief: `docs/briefs/code-coverage.md`. Six agent packs here and three
in `cc4-more.md`; shared packs in `cc4-shared.md`; ranked build list in
`cc4-build.md`. Nothing in any pack or code was changed.

Status: **in** = in code and tested; **part** = some in code; **text** =
no code does it. Judgement work (choosing, persuading, attending a
room) is left out. Path keys:

- E = `packages/engine/src/marketing/`, ET = its `tests/marketing/`
- C = `packages/contract/src/`, CT = `packages/contract/tests/`
- S = `S/`
- ST = `packages/marketing/tests/marketing/`

The pattern: the product enforces the shape of each document, release
levels, status moves, spend and attempts. It does not compute the
numbers these agents report (flow, load, health, margin, schedule).
The agent types them; a document check only tests the shape.

## managing-director

|Capability|Status|File or gap|
|---|---|---|
|Price = cost x multiplier|in|S/toolhost-prices, records-price; ET/cost-parts|
|Rate card, package, discount|text|only recommendation prices exist|
|Proposal shape, no-promise rule|part|C/art-proposal, C/promises|
|Margin at or above floor check|text|no check on the proposal|
|Pitch qualification gates|text|no scoring of an enquiry|
|Major-strategy rule|in|E/major; ET/major|
|Sign-off, release levels|in|E/status, E/release; ET/status|
|Standing release records|in|C/standing-release; ET/standing-plan|
|Scorecard: eight metrics|part|C/art-agency-scorecard checks shape only|
|Invoices (fees only), VAT|in|S/billing-invoice; ST/billing|
|Chase ladder to day 15|text|S/billing-renewal is plan renewal only|
|Never hold client media money|in|E/spend, S/sync-spend; ET/spend|
|Concentration cap, rev per head|text|field names only in the scorecard|
|Capacity, hire, freelancer call|text|policy row only (C/policy)|
|Hand a matter on (escalate)|in|S/toolhost-misc; ST/p1-escalate|
|Client report verdict|in|E/points, C/art-review-decision; ET/points|
|Never name a model or tool|in|C/hidden-names|

Counts: in 9, part 2, text 6.

## account-manager

|Capability|Status|File or gap|
|---|---|---|
|Scope check (in or out)|in|E/scope; ET/scope|
|Work request names its change order|in|C/art-work-request; CT test|
|Change order: hours at rate card|part|C/art-change-order sums; no rate card|
|Client says no with a comment|in|S/changes; ST/changes|
|Sign off or return vs checklist|in|E/status, E/points; ET/points|
|Weekly update shown, not released|in|E/triggers, E/release; ET/triggers|
|Escalation note and options|part|C/art-escalation shape; thresholds not coded|
|Health score|text|a field in C/art-escalation; nothing computes it|
|Decision log from calls and chats|text|no record shape; no chat or call input|
|CRM record and notes|text|no CRM connector|
|Renewal date, upsell tracking|part|S/billing-renewal renews plan only|
|Dashboard PDF to client, dated|text|no scheduled export or snapshot|
|Business messaging, 24h window|part|P/connect-whatsapp; campaigns only|

Counts: in 5, part 4, text 4.

## project-manager

|Capability|Status|File or gap|
|---|---|---|
|Next steps from the lifecycle|in|E/lifecycle; ET/lifecycle; ST/m2a-orch|
|Task started, blocked, done|in|S/toolhost-misc; C/art-task-log (time order)|
|Plan tables agree (ids, rows)|in|C/art-project-plan; CT test|
|Schedule back from a date|text|plan holds fields; nothing schedules|
|Critical path, dependencies|text|C section only; no graph or float|
|WIP limits, level loads to 80%|text|resource-confirmation holds a percent|
|Pre-delivery gate|part|E/gates, S/finish-gate; PM checklist not coded|
|Weekend, holiday, Ramadan, permits|text|plan fields only; no calendar data|
|Status report: RAG, slip forecast|part|C/art-status-report shape; no slip sums|
|Internal alerts and digests|part|P/watch for figures; no task digest|
|Re-plan under change control|part|versions in E/status; no plan diff|
|Booking sheet for suppliers|text|no shape, no tool|

Counts: in 3, part 4, text 5.

## operations-manager

|Capability|Status|File or gap|
|---|---|---|
|Flow metrics from logs|part|C/art-ops-review-rows names them; none computed|
|Bottleneck, aged items|text|no analysis of task-log or audit|
|Load under 80% per person, agent|text|P/queue/src/sim only (simulation)|
|Reorder queue, WIP hold, due +1 day|part|classes in C/policy; no actuator|
|Freelancer roster standing release|part|E/standing-cover; no roster record|
|SOP draft and adopt|in|C/art-sop; CT test; status moves|
|Sign off plan, build, QA report|in|E/status, E/reviewers-when; ET/status|
|Pause an owned automation|in|S/switches; ST/switches|
|Machine cost, month position|in|S/meter, S/meter-position; ST/meter|
|Margin and cost forecast|part|S/records-cost, records-price; no forecast|
|Tool and subscription register|text|operator cost only; no tool list|
|Incident: suspension, wrong post|part|S/sync-account, worker-payload-more|
|Security questionnaire answers|part|C shape; no library of answers or facts|
|Staff and access offboarding|text|no tool; client leaving is scope only|

Counts: in 4, part 6, text 4.

## client-onboarding

|Capability|Status|File or gap|
|---|---|---|
|Read intake files, links, notes|in|S/intake*, P/intake-reader; ST/intake|
|Sort notes by kind|in|S/intake-sort*; ST/intake-sort|
|Brief faults (unsourced, observed)|in|E/brief-review; ET/proof-brief|
|Baseline from site and accounts|in|S/survey, site_survey, site_look; ST/survey|
|Trade licence, regulated sector|in|S/intake-licence; E/regulated; ET/regulated|
|Access through platform sharing|in|P/connect-*, S/sync-account, sync-tokens|
|No card number kept|in|S/intake-notice|
|Password never sent in notes|part|notes are not scanned for one|
|Check scope before start|in|E/scope, E/gates; ET/gates|
|Welcome and reminders, signed flow|in|E/triggers, P/signup/src/flow|
|Access checklist dated, blocked|part|C shape; status set by the agent|
|Cost per result vs budget|part|E/plan-size sizes pieces; ratio not computed|
|Dashboards requested|text|no dashboard tool|
|Contract e-signature|text|stated as not in the product|

Counts: in 9, part 3, text 2.

## quality-reviewer

|Capability|Status|File or gap|
|---|---|---|
|Review a generation plan|in|E/generation-rule; S/toolhost-make|
|Accept or refuse an attempt|in|S/toolhost-make-judge, E/attempts; ST/mk-make|
|Second attempt is the last|in|E/attempts; ET/attempts|
|Viewer's report, hold|in|E/viewer-hold; ET/viewer-hold|
|Design deliverable review|in|S/toolhost-review; ST/t9-review|
|Hold and release a piece|in|S/queue*, E/silence; ST/queue-release|
|Film audit: pace, sound, captions|part|P/viewer-av, P/finish; viewer model|
|Delivery profile and loudness|in|P/delivery-profiles, finish; their tests|
|Refusal names row, timecode, change|part|C/art-review-decision; timecode free|
|First-attempt share|part|attempts counted (S/make-attempts); no share report|
|Bulk sampling for the reviewer|text|S/queue-batch is client release batching|
|Fall-back step after refusal 2|part|plan holds it; no code applies it|

Counts: in 7, part 4, text 1.
