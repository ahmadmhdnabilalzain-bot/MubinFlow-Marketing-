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

## Summary of state

Built: 3 rows. Partly built: 5. Not built: 1. Rows: 9.

## Rows

### PM01. Work breakdown and estimates

- Mastery: breaks a brief into tasks a person or agent can finish,
  with a range for each and the norm it rests on.
- Proof task: break the daleel project into tasks and estimate each.
- Measured by: engine plan-sizing tests; second reader.
- Pass line: every task has an owner kind, a range and a norm; the
  reader finds no task over two working days without a split.
- State: partly built
- Backed by: skills/project-manager/frameworks/work-breakdown.md,
  skills/project-manager/frameworks/estimation-norms.md,
  packages/engine/tests/marketing/plan-sizing.test.ts
- Gap: sizing code is proven; estimates have no actuals to compare.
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
- State: built
- Backed by: packages/engine/src/marketing/schedule-check.ts,
  packages/engine/src/marketing/schedule-core.ts,
  packages/engine/tests/marketing/schedule-check.test.ts,
  packages/engine/tests/marketing/schedule-plan.test.ts,
  skills/project-manager/frameworks/critical-path-and-buffers.md
- Reference: PMI scheduling method; Goldratt critical chain, buffers.

### PM03. Gulf working calendar

- Mastery: counts working days right across weekends, Ramadan hours,
  Eid and moving dates, for each market.
- Proof task: schedule a delivery across Eid al-Fitr in the UAE and
  Saudi Arabia.
- Measured by: engine Gulf calendar tests.
- Pass line: all named tests pass, and: working days match the calendar for each
  market; moving dates follow the stated rule; the tests pass.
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
- State: built
- Backed by: packages/engine/src/marketing/status.ts,
  packages/engine/tests/marketing/status.test.ts,
  skills/project-manager/frameworks/task-state-machine.md,
  skills/project-manager/templates/status-report.md
- Reference: Kanban method (Anderson); PMI status reporting.

### PM05. Risk, change and scope control

- Mastery: a live risk register, change control that prices and dates
  every change, and scope held against the signed brief.
- Proof task: run a change that adds a platform after kickoff and log
  it with its date and cost effect.
- Measured by: change-control checklist; engine proposal tests.
- Pass line: each change has a cost and a date effect before approval;
  no work starts without a signed order; register has owners.
- State: partly built
- Backed by: skills/project-manager/playbooks/change-control.md,
  skills/project-manager/frameworks/risk-register.md,
  packages/engine/tests/marketing/proposal.test.ts
- Gap: sums proven; no live change run.

### PM06. Client input chasing

- Mastery: gets what the client owes on time, with a ladder that is
  firm and kind, and re-plans when the input is late.
- Proof task: run the chase ladder for a late asset and re-plan.
- Measured by: schedule-check tests for the re-plan; second reader.
- Pass line: every point holds: the re-plan moves the date by the
  late days; the ladder names each step and its day; the reader finds
  each note courteous.
- State: partly built
- Backed by: packages/engine/tests/marketing/schedule-check.test.ts,
  skills/project-manager/playbooks/client-input-chasing.md
- Gap: the re-plan is proven; the chase has no timer or tool, and
  wording has no scored run. The silence tests cover release by
  silence only.

### PM07. Meetings and notes

- Mastery: a kickoff, a work-in-progress meeting and notes with owners
  and dates, so nothing is lost.
- Proof task: write notes for the rimal meeting and check each action.
- Measured by: notes template; second reader.
- Pass line: every action has an owner and a date; the reader finds
  no decision missing from the notes.
- State: partly built
- Backed by: skills/project-manager/playbooks/meeting-kickoff.md,
  skills/project-manager/templates/meeting-notes.md,
  skills/project-manager/examples/meeting-notes-rimal.md
- Gap: no reader trial; no live meeting.

### PM08. Pre-delivery gate and launch

- Mastery: nothing leaves the agency unchecked: brief coverage,
  cross-document figures, rights and approvals, with a launch runbook.
- Proof task: run the gate on a fixture piece and a fixture with a
  figure that differs across two documents.
- Measured by: pre-delivery and cross-document checklists; engine
  preflight and gates tests.
- Pass line: every point holds: the differing figure is caught; an unapproved
  claim is held; checklists pass on the clean fixture.
- State: partly built
- Backed by: skills/project-manager/playbooks/pre-delivery-gate.md,
  skills/project-manager/checklists/cross-document-gate.md,
  packages/engine/tests/marketing/preflight.test.ts,
  packages/engine/tests/marketing/gates.test.ts
- Gap: gates are proven; the cross-document read is checked by a
  person, not by a tool.

### PM09. Retrospective and delivery metrics

- Mastery: measures on-time, rework and cost against plan, and turns
  each miss into a rule that changes the next plan.
- Proof task: run a retrospective on the daleel log and write the
  rules that follow.
- Measured by: delivery metrics framework; second reader.
- Pass line: every point holds: each metric computed from the log; each rule
  traces to a miss; the next plan changes by it.
- State: not built
- Backed by: skills/project-manager/playbooks/retrospective.md,
  skills/project-manager/frameworks/delivery-metrics.md
- Gap: no code reads a task log for on-time or rework; no run has
  changed a later plan.
