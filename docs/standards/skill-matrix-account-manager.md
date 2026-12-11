# Skill matrix: the account manager

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). Round 39, unit MX1. The shape is that of
`skill-matrix-web.md`: seven fields per row, and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check rules as code
  and never prove tone or judgement.
- **The eval sheets** (`evals/account-manager/`): scenarios and a
  rubric scored by a second reader. No scored run is recorded.
- **Pack check**: `node tools/validate-pack.mjs skills/account-manager`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

## Summary of state

Built: 1 row. Partly built: 7. Not built: 1. Rows: 9.

## Rows

### AM01. Request to brief

- Mastery: turns a loose client request into a brief a creative or
  specialist can start from, with gaps asked once and assumptions shown.
- Proof task: take the rimal work request and write the brief; list
  each gap and each assumption.
- Measured by: brief standard checklist; engine brief-routes tests for
  open fields.
- Pass line: every checklist item passes; open fields are asked as one
  question, the rest as boxes; a second reader finds no missing input.
- State: partly built
- Backed by: packages/engine/src/marketing/brief-routes.ts,
  packages/engine/tests/marketing/brief-routes.test.ts,
  skills/account-manager/playbooks/request-to-brief.md,
  skills/account-manager/checklists/brief-standard.md
- Gap: field routing is proven; no blind trial that a specialist can
  start from the brief alone.
- Reference: IPA creative brief practice; APG planning briefs.

### AM02. Scope and expectations

- Mastery: states what the client gets, in counts and lengths, from
  what they ticked and can pay for, and what is left out and why.
- Proof task: build the scope and expectation counts for three budgets
  and two linked platform sets.
- Measured by: engine scope and expectation tests.
- Pass line: counts, lengths, costs and prices match the table and are
  identical for identical inputs; a kind no platform can carry is out.
- State: built
- Backed by: packages/engine/src/marketing/scope.ts,
  packages/engine/src/marketing/expectation.ts,
  packages/engine/tests/marketing/scope.test.ts,
  packages/engine/tests/marketing/expectation.test.ts,
  skills/account-manager/frameworks/expectation-management.md

### AM03. Scope change and change orders

- Mastery: prices added work, nets credits, holds the line on rounds,
  and keeps the client's goodwill.
- Proof task: take the tharwa change order and run one that adds a
  platform after sign-off, and one that cuts a piece.
- Measured by: engine proposal-change tests; the change order template.
- Pass line: added work is netted against the credit to the fil; a
  change under the floor is refused; every change has a signed order.
- State: partly built
- Backed by: packages/engine/src/marketing/proposal-change.ts,
  packages/engine/tests/marketing/proposal.test.ts,
  skills/account-manager/playbooks/scope-change.md,
  skills/account-manager/templates/change-order.md
- Gap: the sums are proven; the conversation has no scored run.

### AM04. Feedback rounds and translation

- Mastery: turns client feedback into clear instructions, resolves
  conflicts between approvers, keeps the round count honest.
- Proof task: consolidate three contradicting comments on one piece
  into one instruction set and a note to the client.
- Measured by: evals rubric; engine rounds-meter tests for counts.
- Pass line: no contradiction left; each change traces to a comment;
  round count recorded; rubric level 3.
- State: partly built
- Backed by: packages/marketing/tests/marketing/services/rounds-meter.test.ts,
  skills/account-manager/playbooks/feedback-rounds.md,
  skills/account-manager/frameworks/feedback-translation.md
- Gap: counting is proven; no scored translation run.

### AM05. Client updates and reports

- Mastery: a weekly update and a monthly report a client reads in two
  minutes: result, cause, next step, and one ask.
- Proof task: write the sahaab update and a monthly report from the
  figures; run the report checklist.
- Measured by: client-report-review checklist; figures tests for the
  numbers shown.
- Pass line: every number ties to a source; no claim of cause without
  evidence; a client reader names the next step unprompted.
- State: partly built
- Backed by: packages/engine/tests/marketing/figures.test.ts,
  skills/account-manager/playbooks/monthly-report.md,
  skills/account-manager/checklists/client-report-review.md,
  skills/account-manager/examples/client-update-sahaab.md
- Gap: no reader trial; figures are proven, writing is not.
- Reference: Google Analytics reporting practice; IPA Effectiveness
  case-writing for the story of a result. Technique only.

### AM06. Escalation and bad news

- Mastery: raises a problem early with facts, a recovery plan and a
  date, and routes what it cannot decide to a person.
- Proof task: run the rimal escalation and a missed-deadline case.
- Measured by: engine flags tests; evals rubric.
- Pass line: a flagged item reaches a named person; rubric level 3;
  the client note carries cause, fix and date.
- State: partly built
- Backed by: packages/engine/src/marketing/flags.ts,
  packages/engine/tests/marketing/flags.test.ts,
  skills/account-manager/frameworks/bad-news-recovery.md,
  skills/account-manager/templates/escalation.md
- Gap: routing is proven; wording has no scored run.

### AM07. Account health and renewal

- Mastery: reads health from delivery, payment, response time and
  mood, and acts before the client leaves.
- Proof task: score a healthy, a late-paying and an overdue account.
- Measured by: engine health tests; a second reader for the actions.
- Pass line: all named tests pass, and: a clean account scores 100; an
  invoice at day 15 opens an escalation whatever the score; the reader
  finds each action early enough to keep the client.
- State: partly built
- Backed by: packages/engine/src/marketing/health-score.ts,
  packages/engine/tests/marketing/health.test.ts,
  skills/account-manager/frameworks/account-health-metrics.md
- Gap: the score is proven; response time and mood are not measured by
  any tool, and no renewal case has been run.

### AM08. Stakeholders and negotiation

- Mastery: maps who decides, who blocks and who signs, and negotiates
  scope and price without losing the account.
- Proof task: map the stakeholders of the daleel plan and write the
  negotiation note for a 20 percent price cut ask.
- Measured by: a second reader; evals rubric.
- Pass line: reader finds the decider and the blocker named; the note
  trades scope for price and holds the floor; rubric level 3.
- State: partly built
- Backed by: skills/account-manager/frameworks/stakeholder-mapping.md,
  skills/account-manager/frameworks/negotiation-scope.md,
  skills/account-manager/examples/account-plan-daleel.md
- Gap: no scored run; no live negotiation trial.
- Reference: Harvard Program on Negotiation method; Cialdini on
  commitment. Technique only.

### AM09. Bilingual client memo

- Mastery: a memo that reads natively in Arabic and English, with
  terms, numerals and direction right, not a translation.
- Proof task: write the same memo in both languages and have a Gulf
  reader mark both.
- Measured by: the reader panel; engine Arabic copy tests.
- Pass line: reader accepts both with no change; copy tests find no
  direction, numeral or term fault.
- State: not built
- Backed by: skills/account-manager/frameworks/bilingual-memo.md,
  packages/engine/tests/marketing/arabic-copy.test.ts
- Gap: faults are detected by code; no memo is drafted by the agent
  and read by the reader panel.
