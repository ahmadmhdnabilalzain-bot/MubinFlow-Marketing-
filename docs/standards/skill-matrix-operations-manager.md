# Skill matrix: the operations manager

Version 2, 2026-12-11 (round 58: a "Taught in" field per row).
Owner directions: `LEDGER.md` 4en (mastery, a measured proof per
skill). Round 39, unit MX1. The shape is that of `skill-matrix-web.md`:
seven fields per row, plus "Taught in", which names the pack files
that teach the skill. `built` means a proof could be run today with
the tool named and its pass line read from the output. Knowledge in a
pack alone is at most `partly built`.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check meters,
  gates and sums as code; they never prove a process is well designed.
- **Service tests** (`packages/marketing/tests/marketing/services/`):
  the same runner, for the operating services.
- **The eval sheets** (`evals/operations-manager/`): scored by a
  second reader; no scored run is recorded.
- **Pack check**: `node tools/validate-pack.mjs skills/operations-manager`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

Re-marked in round 49 (audit): the engine, marketing, watch, queue
and runner suites were run and passed. Ledger 4er stands: no person
is in the loop; a client note is sent by the system after its check.

## Summary of state

Built: 3 rows. Partly built: 10. Not built: 0. Rows: 13.

## Rows

### OM01. Capacity and utilisation

- Mastery: knows who and what can take which work this week, plans to
  a utilisation that leaves room, and sees a queue before it grows.
- Proof task: load a week of pieces on a fixture team and read the
  capacity and queue figures.
- Measured by: capacity and effort service tests; flow metrics.
- Pass line: all named tests pass, and: loads and queues are exact; nothing is
  planned past a stated capacity; the tests pass.
- State: partly built
- Backed by: packages/marketing/src/marketing/services/capacity.ts,
  packages/marketing/tests/marketing/services/effort.test.ts,
  skills/operations-manager/playbooks/capacity-planning.md,
  skills/operations-manager/frameworks/utilisation-queues.md
- Taught in: `playbooks/capacity-planning.md` (80 per cent knee, load by
  week), `frameworks/utilisation-queues.md` (queue wait),
  `playbooks/confirm-resources.md`, `frameworks/resource-models.md`.
- Gap: the meters are proven; the plan choice has no scored run.
  Newer: `agency-load.ts` gives each agent's utilisation from the task
  log and flags a load above 80 percent. It has no test file of its
  own (agency-check and agency-flow tests reach it) and no agent tool
  calls it.
- Reference: Little's law and queue theory in Reinertsen, Principles
  of Product Development Flow; Goldratt, The Goal.

### OM02. Bottlenecks and flow

- Mastery: finds the one constraint, protects it, and measures the
  gain from each fix.
- Proof task: read the tharwa bottleneck example, then find the
  constraint in a fixture log.
- Measured by: flow metrics framework; second reader.
- Pass line: every point holds: the named constraint matches the log's longest
  queue; a fix names its before and after figure.
- State: partly built
- Backed by: skills/operations-manager/playbooks/bottleneck.md,
  skills/operations-manager/frameworks/theory-of-constraints.md,
  skills/operations-manager/examples/bottleneck-tharwa.md
- Taught in: `playbooks/bottleneck.md`, `frameworks/theory-of-constraints.md`,
  `frameworks/flow-metrics.md`; worked in `examples/bottleneck-tharwa.md`.
- Gap: no code names the constraint or the longest queue. Newer
  `agency-flow.ts` gives lead and cycle time, throughput, work in
  progress, rework and release queue age from the log (tested, pass),
  the base of a constraint reading; no before and after measured.

### OM03. Spend control and cost per piece

- Mastery: sees spend against plan every day, flags a day over the cap
  and a rise over baseline, and knows the cost of each piece. No
  money limit stops any work before launch, our own tests included (4ui,
  4ys): spend is estimated truly before, counted and flagged after.
- Proof task: feed a plan with on, ahead and behind days and a spike.
- Measured by: engine spend-watch and cost-parts tests.
- Pass line: on inside the margin; ahead and behind outside it with
  the figures; one fil over a cap is flagged; no float drift; a thin
  baseline gives no false alarm.
- State: built
- Backed by: packages/engine/src/marketing/spend-watch.ts,
  packages/engine/src/marketing/cost-parts.ts,
  packages/engine/tests/marketing/spend-watch.test.ts,
  packages/engine/tests/marketing/cost-parts.test.ts,
  skills/operations-manager/playbooks/cost-per-piece-and-messages.md
- Taught in: `playbooks/cost-per-piece-and-messages.md`,
  `playbooks/cost-control.md`.

### OM04. Quality system and sign-off gates

- Mastery: a gate at each hand-off that passes or returns work with a
  reason, and a record of each decision.
- Proof task: pass, return and refuse work through the gate with the
  wrong signer, the wrong status and a missing review.
- Measured by: engine status and gates tests.
- Pass line: a stranger, a wrong status and a missing review are all
  refused; a return clears earlier reviews; the tests pass.
- State: built
- Backed by: packages/engine/src/marketing/status.ts,
  packages/engine/src/marketing/gates.ts,
  packages/engine/tests/marketing/status.test.ts,
  packages/engine/tests/marketing/gates.test.ts,
  skills/operations-manager/playbooks/sign-off-gates.md
- Taught in: `playbooks/quality-system.md`, `playbooks/sign-off-gates.md`, the
  five sign-off and review checklists, `checklists/pre-handoff.md`.
- Reference: ISO 9001 process approach (method only, no claim of
  certification); Deming PDCA.

### OM05. Rights, licences and release

- Mastery: no asset or claim leaves the agency without proof of the
  right to use it and an approval where one is due.
- Proof task: release a piece with a font of unknown licence, a stock
  picture and a regulated claim.
- Measured by: engine rights-gate and release tests.
- Pass line: all named tests pass, and: unknown rights are held, never passed; a
  regulated claim needs its named approver; the tests pass.
- State: built
- Backed by: packages/engine/src/marketing/rights-gate.ts,
  packages/engine/src/marketing/release.ts,
  packages/engine/tests/marketing/rights-gate.test.ts,
  packages/engine/tests/marketing/release.test.ts,
  skills/operations-manager/frameworks/client-assurance.md
- Taught in: `frameworks/client-assurance.md` and
  `playbooks/sign-off-gates.md`; the licence and approval rules also sit in
  the shared compliance pack.

### OM06. SOPs and automation

- Mastery: writes a procedure a fresh agent follows exactly,
  and automates only what is stable, with a stop for what is not.
- Proof task: write the SOP for one daily task; give it to a fresh
  agent and watch.
- Measured by: SOP template checklist; the fresh agent's result.
- Pass line: the fresh agent completes the task with no question; each
  automated step has a stop and an owner.
- State: partly built
- Backed by: skills/operations-manager/playbooks/sop-writing.md,
  skills/operations-manager/templates/sop.md,
  skills/operations-manager/frameworks/auto-adjust-ladder.md,
  skills/operations-manager/examples/sop-daleel.md
- Taught in: `playbooks/sop-writing.md`, `templates/sop.md`,
  `playbooks/automation-management.md`, `frameworks/auto-adjust-ladder.md`;
  worked in `examples/sop-daleel.md`.
- Gap: no fresh-agent trial.

### OM07. Tool governance and access

- Mastery: every tool and platform login is listed with its owner and
  scope; access ends when it should; no secret sits in a chat.
- Proof task: audit the tool list and access for the sahaab account.
- Measured by: access review checklist; engine secrets tests.
- Pass line: every point holds: each tool has an owner and a review date;
  revoked access is shown; secrets never appear in output.
- State: partly built
- Backed by: packages/marketing/tests/marketing/secrets-never.test.ts,
  skills/operations-manager/playbooks/tool-governance.md,
  skills/operations-manager/checklists/access-review.md,
  skills/operations-manager/frameworks/access-management.md
- Taught in: `playbooks/tool-governance.md`,
  `frameworks/access-management.md`, `frameworks/tool-selection.md`,
  `checklists/access-review.md`, `tools.md`.
- Gap: secret handling is proven; the audit has no scored run.

### OM08. Incidents and continuity

- Mastery: a mistake or outage is found, contained, told and fixed
  with a record, and the business keeps running.
- Proof task: run a simulated wrong-post incident from detection to
  the client note.
- Measured by: incident playbook; engine attempts and flags tests.
- Pass line: every point holds: contained within the stated time; the client
  note is sent by the system after its check, with the owner told; the
  record lists cause, fix and rule changed.
- State: partly built
- Backed by: packages/engine/tests/marketing/attempts.test.ts,
  skills/operations-manager/playbooks/incident-response.md,
  skills/operations-manager/frameworks/business-continuity.md
- Taught in: `playbooks/incident-response.md`,
  `frameworks/business-continuity.md`, `frameworks/ad-account-risk.md`,
  `playbooks/meeting-retro.md`.
- Gap: attempt limits are proven; no drill has been run.

### OM09. Client assurance and security questionnaires

- Mastery: answers a client security or vendor questionnaire truthfully
  from what the agency does, without claiming a certification.
- Proof task: answer the tharwa questionnaire and have a second
  reader check every answer against a fact.
- Measured by: questionnaire structure framework; second reader.
- Pass line: each answer points to a fact or says not done; no claim
  of compliance or certification; reader finds none invented.
- State: partly built
- Backed by: skills/operations-manager/examples/questionnaire-tharwa.md,
  skills/operations-manager/frameworks/questionnaire-answers-structure.md,
  skills/operations-manager/templates/security-questionnaire-answers.md
- Taught in: `frameworks/client-assurance.md`,
  `frameworks/questionnaire-answers-structure.md`,
  `templates/security-questionnaire-answers.md`,
  `checklists/client-assurance-review.md`; worked in the two Daleel and Tharwa
  examples.
- Gap: no reader trial.

### OM10. Agency financials and cost control

- Mastery: reads agency cost, margin and cash by account and by tool,
  and cuts spend that earns nothing.
- Proof task: run the ops review for rimal with costs and margins.
- Measured by: engine agency-margin tests; ops review checklist.
- Pass line: margins are exact; a cost with no revenue is shown apart;
  each cut names its saving and its risk.
- State: partly built
- Backed by: packages/engine/tests/marketing/agency-margin.test.ts,
  packages/engine/tests/marketing/cost-parts.test.ts,
  skills/operations-manager/frameworks/agency-financials.md,
  skills/operations-manager/playbooks/cost-control.md
- Taught in: `frameworks/agency-financials.md`, `playbooks/cost-control.md`,
  `playbooks/ops-review.md`; worked in `examples/ops-review-rimal.md`.
- Gap: margins are exact and a cost with no revenue is shown apart
  (tests pass); run cost by role is read by tools/run-costs.mjs. No
  tool reads tool and licence costs across accounts, so a cut names no
  saving or risk by code.

### OM11. What the operator watches: alerts, queue and vendors

- Mastery: sees a late queue, a refusing vendor or a lapsing key from
  data, raises each cause once, and logs ids only.
- Proof task: run the hard day through the watch rules, then a quiet
  day, a changed rule and a failed send.
- Measured by: watch tests; queue and runner tests.
- Pass line: a quiet day finds nothing; each cause is found and raised
  once; a failed send retries without raising again; no secret or
  client word reaches a log; a unit over its estimate runs and is flagged.
- State: partly built
- Backed by: packages/watch/src/rules.ts,
  packages/watch/src/alerts.ts,
  packages/watch/tests/log.test.ts,
  packages/queue/src/budget.ts,
  packages/runner/src/runner.ts
- Taught in: `playbooks/watch-rules.md` (what is watched, when it
  alerts, who is told), `frameworks/ai-agent-operations.md`,
  `playbooks/client-service-levels.md`; the rules themselves are code.
- Gap: watch (23), queue (34 pass, 2 skipped) and runner (43 pass, 1
  skipped) pass on fakes; no live notifier or queue was watched
  through a real day; the agent has no tool to read alerts.

### OM12. Provider accounts, balances and vendors

- Mastery: every provider (generation, voice, data, hosting) has an
  owner, a funded balance and a stated fallback; a refusing vendor is
  routed round, never guessed.
- Proof task: size each provider's balance for a month; mark a vendor
  that refuses and a key about to lapse.
- Measured by: engine funding tests; watch rules tests.
- Pass line: the need is the most the rules allow, rounded up to a
  millionth; a refusing vendor and a lapsing key are marked once; the
  fallback is named in the SOP.
- State: partly built
- Backed by: packages/engine/src/marketing/funding.ts,
  packages/engine/tests/marketing/funding.test.ts,
  packages/host-prod/src/vendors.ts,
  packages/watch/src/rules.ts,
  skills/operations-manager/playbooks/vendors.md
- Taught in: `playbooks/vendors.md`,
  `frameworks/tool-selection.md`, `uae.md` (payment).
- Gap: sums and marks are proven; no live balance is read; a
  fallback per provider is not checked by any tool.

### OM13. Client data, retention and erasure

- Mastery: holds only the data the work needs, keeps each client's
  rows apart, ends access when work ends, and erases on request in
  the time the law gives.
- Proof task: show a session only its own client's rows; erase a
  client and list what remains and why.
- Measured by: queue isolation tests; marketing secrets tests.
- Pass line: a session sees only its client's rows; no secret appears
  in output; an erasure removes every row and file of the client or
  names what it keeps and why.
- State: partly built
- Backed by: packages/queue/src/isolation.ts,
  packages/marketing/tests/marketing/secrets-never.test.ts,
  skills/operations-manager/frameworks/access-management.md,
  skills/compliance/SKILL.md
- Taught in: `playbooks/retention-schedule.md` (the schedule, the
  clocks, who removes), `frameworks/access-management.md`,
  `playbooks/client-offboarding.md`, `uae.md` (data), shared
  `compliance` pack.
- Gap: isolation and secrets are proven; no erasure, export or
  retention code exists; the schedule is a list carried out by the tool
  owner, with house-rule periods. Links
  to AM13. No claim of compliance with any law is made.
