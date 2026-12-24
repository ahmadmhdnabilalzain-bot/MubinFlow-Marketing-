# Skill matrix: the project manager

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). Round 39, unit MX1. The shape is that of
`skill-matrix-web.md`: seven fields per row, and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check dates, paths
  and gates as code; they never prove a plan is wise.
- **The eval sheets** (`evals/project-manager/`): scored by a second
  reader; no scored run is recorded.
- **Pack check**: `node tools/validate-pack.mjs skills/project-manager`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

Re-marked in round 49 (audit): the engine, marketing, watch and queue
suites were run and passed. Ledger 4er stands: no person is in the
loop; "a reader" is an automated reader and the client is chased by
the system.

Re-read in round 58: every file in the pack is reached from the
router and no link is dead. Each row now names where it is taught.

## Summary of state

Built: 3 rows. Partly built: 8. Not built: 0. Rows: 11.

## Rows

### PM01. Work breakdown and estimates

- Mastery: breaks a brief into tasks a person or agent can finish,
  with a range for each and the norm it rests on.
- Proof task: break the daleel project into tasks and estimate each.
- Measured by: engine plan-sizing tests; second reader.
- Pass line: every task has an owner kind, a range and a norm; the
  reader finds no task over two working days without a split.
- Taught in: frameworks/work-breakdown.md, frameworks/estimation-norms.md,
  playbooks/project-plan.md, playbooks/estimate-and-schedule.md,
  playbooks/scope-and-acceptance.md; evals scenarios 1 and 9
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: skills/project-manager/frameworks/work-breakdown.md,
  skills/project-manager/frameworks/estimation-norms.md,
  packages/engine/tests/marketing/plan-sizing.test.ts
- Gap: sizing code is proven; estimates have no actuals to compare.
  The log of actuals now exists as code (agency-items, agency-flow);
  no check sets an estimate against a finished item's cycle time.
- Reference: PMI Practice Standard for WBS; reference-class method.

### PM02. Schedule and critical path

- Mastery: dates from the task graph, the working calendar and
  capacity; the critical path named; a slip moves what it should.
- Proof task: schedule the daleel plan, then remove a date and a
  working day and read what moves.
- Measured by: engine schedule-check and schedule-plan tests.
- Pass line: all named tests pass, and: the calendar the plan states is read; a
  wrong date, a wrong path and a wrong capacity are named; a removed date moves
  the schedule; unschedulable tasks are said so.
- Taught in: frameworks/critical-path-and-buffers.md, frameworks/marketing-
  dependency-chains.md, playbooks/estimate-and-schedule.md,
  templates/project-plan.md; scenario 1
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: built
- Backed by: packages/engine/src/marketing/schedule-check.ts,
  packages/engine/src/marketing/schedule-core.ts,
  packages/engine/tests/marketing/schedule-check.test.ts,
  packages/engine/tests/marketing/schedule-plan.test.ts,
  skills/project-manager/frameworks/critical-path-and-buffers.md
- Reference: PMI scheduling method; Goldratt critical chain, buffers.

### PM03. UAE working calendar

- Mastery: counts working days right across weekends, Ramadan hours,
  Eid and moving dates, in the UAE.
- Proof task: schedule a delivery across Eid al-Fitr in the UAE.
- Measured by: engine Gulf calendar tests.
- Pass line: all named tests pass, and: working days match the UAE calendar;
  moving dates follow the stated rule; the tests pass.
- Taught in: uae.md, playbooks/estimate-and-schedule.md; scenario 8
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: built
- Backed by: packages/engine/src/marketing/gulf-calendar-work.ts,
  packages/engine/src/marketing/gulf-calendar-dates.ts,
  packages/engine/tests/marketing/gulf-calendar-work.test.ts,
  packages/engine/tests/marketing/gulf-calendar-dates.test.ts,
  skills/project-manager/playbooks/multi-market-adaptation.md

### PM04. Status and task state

- Mastery: every task in one state, moved by one person, with a
  reason; status reports tie to the log.
- Proof task: move a task through every state and report the status.
- Measured by: engine status tests; schedule-check report compare.
- Pass line: all named tests pass, and: a stranger, a wrong status and a missing
  signer are refused; a report that differs from the forecast and log is named.
- Taught in: frameworks/task-state-machine.md, frameworks/status-and-
  alerts.md, playbooks/run-cadence.md, templates/status-report.md,
  templates/task-log.md; scenario 3
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: built
- Backed by: packages/engine/src/marketing/status.ts,
  packages/engine/tests/marketing/status.test.ts,
  skills/project-manager/frameworks/task-state-machine.md,
  skills/project-manager/templates/status-report.md
- Reference: Kanban method (Anderson); PMI status reporting.

### PM05. Risk, change and scope control

- Mastery: a live risk register and scope held against the signed
  brief; extra work is a new order the client places and pays first,
  never a change order or a hand-set price.
- Proof task: run a change that adds a platform after kickoff and log
  it with its date and cost effect.
- Measured by: change-control checklist; engine proposal tests.
- Pass line: every change has a date effect; new pages and languages are
  accepted in the order; other extra work starts only on a new paid
  order; register has owners.
- Taught in: playbooks/change-control.md, frameworks/risk-register.md,
  playbooks/scope-and-acceptance.md, playbooks/consolidate-feedback.md,
  examples/sahaab-permit-chain.md; scenarios 4 and 7
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: skills/project-manager/playbooks/change-control.md,
  skills/project-manager/frameworks/risk-register.md,
  packages/engine/tests/marketing/proposal.test.ts
- Gap: sums proven; no live change run. There are no change orders
  (4qy): extra work is a new order.

### PM06. Client input chasing

- Mastery: gets what the client owes on time, with a ladder that is
  firm and kind, and re-plans when the input is late.
- Proof task: run the chase ladder for a late asset and re-plan.
- Measured by: schedule-check tests for the re-plan; second reader.
- Pass line: every point holds: the re-plan moves the date by the
  late days; the ladder names each step and its day; the reader finds
  each note courteous.
- Taught in: playbooks/client-input-chasing.md, playbooks/monitor-and-
  unblock.md; scenarios 2 and 3
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: packages/engine/tests/marketing/schedule-check.test.ts,
  skills/project-manager/playbooks/client-input-chasing.md
- Gap: the re-plan is proven; wording has no scored run. The chase
  has a daily digest and one alert per cause (watch, 23 tests pass)
  for overdue and at-risk tasks, but no ladder of dated steps to the
  client. The silence tests cover release by silence only.

### PM07. Meetings and notes

- Mastery: the agents' kickoff and work-in-progress meetings, with
  notes, owners and dates, so nothing is lost; no meeting or call with
  the client.
- Proof task: write notes for the rimal meeting and check each action.
- Measured by: notes template; second reader.
- Pass line: every action has an owner and a date; the reader finds
  no decision missing from the notes.
- Taught in: playbooks/meeting-kickoff.md, playbooks/meeting-wip.md,
  playbooks/stakeholder-map-and-contact-report.md, templates/meeting-
  notes.md, examples/meeting-notes-rimal.md
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: skills/project-manager/playbooks/meeting-kickoff.md,
  skills/project-manager/templates/meeting-notes.md,
  skills/project-manager/examples/meeting-notes-rimal.md
- Gap: no reader trial. The product's meeting is agents in two blind
  rounds and a close that writes notes and makes tasks (marketing
  mt1-meeting tests pass); the tasks carry an owner, not shown to
  carry a date.

### PM08. Pre-delivery gate and launch

- Mastery: nothing leaves the agency unchecked: brief coverage,
  cross-document figures, rights and approvals, with a launch runbook.
- Proof task: run the gate on a fixture piece and a fixture with a
  figure that differs across two documents.
- Measured by: pre-delivery and cross-document checklists; engine
  preflight and gates tests.
- Pass line: every point holds: the differing figure is caught; an unapproved
  claim is held; checklists pass on the clean fixture.
- Taught in: playbooks/pre-delivery-gate.md, playbooks/launch-runbook.md,
  checklists/pre-delivery-gate.md, checklists/cross-document-gate.md,
  checklists/go-live.md, checklists/brief-coverage.md; scenarios 5, 6, 11 to
  14
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: skills/project-manager/playbooks/pre-delivery-gate.md,
  skills/project-manager/checklists/cross-document-gate.md,
  packages/engine/tests/marketing/preflight.test.ts,
  packages/engine/tests/marketing/gates.test.ts
- Gap: gates are proven; the cross-document read now runs as an
  automated read (figure log and weekday table, see
  checklists/cross-document-gate.md). No fixture with a figure that
  differs across two documents has yet been run through it.

### PM09. Retrospective and delivery metrics

- Mastery: measures on-time, rework and cost against plan, and turns
  each miss into a rule that changes the next plan.
- Proof task: run a retrospective on the daleel log and write the
  rules that follow.
- Measured by: delivery metrics framework; second reader.
- Pass line: every point holds: each metric computed from the log; each rule
  traces to a miss; the next plan changes by it.
- Taught in: playbooks/retrospective.md, frameworks/delivery-metrics.md,
  playbooks/project-dashboard.md; scenario 9
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: packages/engine/src/marketing/agency-flow.ts,
  packages/engine/src/marketing/agency-items.ts,
  packages/engine/tests/marketing/agency-flow.test.ts,
  skills/project-manager/playbooks/retrospective.md,
  skills/project-manager/frameworks/delivery-metrics.md
- Gap: lead and cycle time, throughput, rework and first-attempt
  share are computed from the task log (tests pass). On-time against
  the promised date and cost against plan are not; no rule is
  written from a miss and no later plan was changed by one.

### PM10. What is late: the daily digest

- Mastery: tells the owner each morning what is overdue or at risk,
  worst first, one alert per cause, with no client words in the log.
- Proof task: run a task list with overdue, at-risk and moved-deadline
  tasks through two days.
- Measured by: watch digest and alert tests.
- Pass line: overdue and at-risk tasks come worst first; one digest a
  day and one alert per cause; a moved deadline is a new cause; every
  list that is not connected is said so.
- Taught in: playbooks/monitor-and-unblock.md, playbooks/run-cadence.md,
  frameworks/status-and-alerts.md
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: packages/watch/src/digest-build.ts,
  packages/watch/src/alerts.ts,
  packages/watch/tests/digest.test.ts,
  skills/project-manager/playbooks/client-input-chasing.md
- Gap: proven on a fake task list; not run against the live task log;
  the digest is sent to the owner and not to the project's agents.

### PM11. Batches and the queue at scale

- Mastery: plans many clients' work at once so no provider limit or
  review seat is passed, and a held unit says why. No money limit stops
  a client's paid order (4ys); our own test runs have hard limits.
- Proof task: queue units for two clients over a provider limit and
  one test run's hard limit; read what runs, waits and is held.
- Measured by: queue and runner tests.
- Pass line: every client's paid order runs and is never held for money, and
  spend over plan is flagged; a test unit over its hard limit is held with the
  reason; a full limit puts a unit back with its time; a thrown run
  fails with its cause; a client sees only its own rows, never another's.
- Taught in: frameworks/capacity-and-flow.md, frameworks/critical-path-and-
  buffers.md, playbooks/supplier-booking.md
  (under `skills/project-manager/`, evals under `evals/project-manager/`)
- State: partly built
- Backed by: packages/queue/src/execute.ts,
  packages/queue/src/limits.ts,
  packages/queue/src/budget.ts,
  packages/marketing/src/marketing/services/queue-batch.ts,
  skills/project-manager/frameworks/critical-path-and-buffers.md
- Gap: queue (34 pass, 2 skipped) passes on fakes; no run against live
  providers at launch size, one to two new clients a day (4wo); no
  estimate of the day's load before it starts; the schedule code does
  not read the queue.
