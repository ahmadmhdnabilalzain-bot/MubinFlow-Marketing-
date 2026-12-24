# Skill matrix: the account manager

Version 2, 2026-12-11 (round 58: "Taught in" per row). Owner
directions: `LEDGER.md` 4en (mastery, a measured proof per skill). Round 39,
unit MX1. The shape is that of `skill-matrix-web.md`: seven fields per row,
and `built` means a proof could be run today with the tool named and its pass
line read from the output. Knowledge in a pack alone is at most `partly
built`.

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

Re-marked in round 49 (audit): the engine suite (129 files, 2568
tests) and the marketing suite (146 files, 1760 tests) were run and
passed. Each row was read against its pass line, not only its tests.
Ledger 4er stands: no person is in the loop, so a "reader" is the
automated Arabic gate (4me) and a "person" is the owner.

## Summary of state

Built: 2 rows. Partly built: 11. Not built: 0. Rows: 13.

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
- Taught in: the steps in `request-to-brief.md`; the pass list in
  `brief-standard.md`; coverage of every asked service in `brief-coverage.md`;
  the shape in `work-request.md`.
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

### AM03. Scope change and request routing

- Mastery: routes added work to a new order the client places and pays
  first, holds the line on rounds, and keeps the client's goodwill.
- Proof task: take the tharwa request-routing record and answer one request
  that adds a platform after sign-off, and one that cuts a piece.
- Measured by: engine proposal-change tests; the request-routing template.
- Pass line: added work becomes a new order, paid first; there is no change
  order and no price set or adjusted by hand; fact corrections are free.
- State: partly built
- Backed by: packages/engine/src/marketing/proposal-change.ts,
  packages/engine/tests/marketing/proposal.test.ts,
  skills/account-manager/playbooks/scope-change.md,
  skills/account-manager/templates/request-routing.md
- Taught in: the order of steps in `scope-change.md`; trades in
  `negotiation-scope.md`; the document in `request-routing.md` and the
  `request-routing-tharwa.md` example.
- Gap: the sums are proven; the conversation has no scored run.
  `marketingChangeOrderPrice` is called by no service or agent tool,
  only by tests. The settled answer has no change order, so
  `proposal-change.ts` does not match it.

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
- Taught in: rounds in `feedback-rounds.md`; reading vague or opposed comments
  in `feedback-translation.md`.
- Gap: counting is proven; no scored translation run.

### AM05. Client updates and reports

- Mastery: a written report a client reads in two minutes: result, cause,
  next step, one ask. Content: once per period, 48 hours after it ends; ads:
  monthly, with the live dashboard. A weekly read stays internal.
- Proof task: write the sahaab period report from the figures; run the
  report checklist.
- Measured by: client-report-review checklist; figures tests for the
  numbers shown.
- Pass line: every number ties to a source; no claim of cause without
  evidence; a client reader names the next step unprompted.
- State: partly built
- Backed by: packages/engine/tests/marketing/figures.test.ts,
  skills/account-manager/playbooks/monthly-report.md,
  skills/account-manager/checklists/client-report-review.md,
  skills/account-manager/examples/client-update-sahaab.md
- Taught in: the weekly slot in `weekly-meeting.md` and `client-update.md`; the
  monthly review in `monthly-report.md`, `client-report-review.md` and
  `dashboard-review.md`; money lines in `account-financials.md`.
- Gap: no reader trial; figures are proven, writing is not.
- Reference: Google Analytics reporting practice; IPA Effectiveness
  case-writing for the story of a result. Technique only.

### AM06. Escalation and bad news

- Mastery: raises a problem early with facts, a recovery plan and a
  date, and routes what it cannot decide to the owner.
- Proof task: run the rimal escalation and a missed-deadline case.
- Measured by: engine flags tests; evals rubric.
- Pass line: a flagged item reaches the Managing Director or the
  owner; rubric level 3; the client note carries cause, fix and date.
- State: partly built
- Backed by: packages/engine/src/marketing/flags.ts,
  packages/engine/tests/marketing/flags.test.ts,
  skills/account-manager/frameworks/bad-news-recovery.md,
  skills/account-manager/templates/escalation.md
- Taught in: thresholds and talks in `escalation-talks.md`; wording in
  `bad-news-recovery.md`; the note in `escalation.md` and `escalation-rimal.md`.
- Gap: routing is proven; wording has no scored run. The matrix
  said a person receives the flag: that is the owner (4er).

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
- Taught in: scoring in `account-health-metrics.md`; the monthly routine in
  `account-health.md`; the plan in `account-plan.md`; money in
  `account-financials.md`.
- Gap: the score is proven; response time and mood are not measured by
  any tool, and no renewal case has been run.

### AM08. Stakeholders and negotiation

- Mastery: maps who decides, who blocks and who signs, and negotiates
  scope without losing the account.
- Proof task: map the stakeholders of the daleel plan and write the
  note answering a 20 percent price cut ask.
- Measured by: a second reader; evals rubric.
- Pass line: reader finds the decider and the blocker named; the note
  changes no price, offers only a smaller order; rubric level 3.
- State: partly built
- Backed by: skills/account-manager/frameworks/stakeholder-mapping.md,
  skills/account-manager/frameworks/negotiation-scope.md,
  skills/account-manager/examples/account-plan-daleel.md
- Taught in: who decides in `stakeholder-mapping.md`; trades in
  `negotiation-scope.md`; the worked plan in `account-plan-daleel.md`.
- Gap: no scored run; no live negotiation trial.
- Reference: Harvard Program on Negotiation method; Cialdini on
  commitment. Technique only.

### AM09. Bilingual client memo

- Mastery: a memo that reads natively in Arabic and English, with
  terms, numerals and direction right, not a translation.
- Proof task: write the same memo in both languages and have the
  `gulf-reader` pack mark both.
- Measured by: the Arabic gate (4me) (`packages/reader-panel`); engine
  Arabic copy tests.
- Pass line: reader accepts both with no change; copy tests find no
  direction, numeral or term fault.
- State: partly built
- Backed by: skills/account-manager/frameworks/bilingual-memo.md,
  packages/engine/tests/marketing/arabic-copy.test.ts,
  packages/reader-panel/tests/panel.test.ts,
  packages/arabic-check/tests/check.test.ts
- Taught in: the fixed shape and both-language rules in `bilingual-memo.md`;
  culture and numerals in `uae.md`.
- Gap: faults are detected by code (run, pass); the Arabic gate (4me)
  passes on recorded answers (15 tests) and the machine Arabic checks
  run keyless (32 pass, 20 skipped: browser and OCR). No memo is
  drafted by the agent and read live; that waits for the key (4er).

### AM10. Approval, a "no", and silence

- Mastery: puts the preview in front of the client, takes a yes or a
  no with a comment, and lets silence approve only where the rule
  allows.
- Proof task: run a piece past its window, a regulated client, a
  budget, a plan and a "no" with a comment.
- Measured by: engine silence and silence-action tests; rounds-meter
  tests for the count.
- Pass line: all named tests pass, and: silence approves only after
  the client's window; never a budget, a plan, a non-piece or a
  regulated client; a "no" returns the piece and counts one round.
- State: built
- Backed by: packages/engine/src/marketing/silence.ts,
  packages/engine/src/marketing/silence-action.ts,
  packages/engine/tests/marketing/silence.test.ts,
  packages/engine/tests/marketing/silence-action.test.ts,
  packages/marketing/tests/marketing/services/rounds-meter.test.ts
- Taught in: sign-off in `deliverable-signoff.md` and the review checklists;
  response windows and the trail in `approvals-trail.md`; strategy approval in
  `present-strategy.md`.
- Gap: the rule is proven; the words that ask the client are not.

### AM11. Invoice, VAT and payment chase

- Mastery: the client sees a tax invoice that adds up, pays on a
  hosted page, and is chased by the ladder, not by feel.
- Proof task: split a gross price into net, tax and gross; run a
  paid, a pending, a failed and a provider-reversed charge (we issue no
  refund, 4no); age an invoice.
- Measured by: engine money-views and billing-rules tests; signup
  and pay-stripe tests.
- Pass line: net plus tax equals gross to the fil; a paid charge never
  changes state; an invoice at day 15 opens an escalation.
- State: partly built
- Backed by: packages/engine/src/marketing/money-views.ts,
  packages/engine/src/marketing/billing-rules.ts,
  packages/engine/tests/marketing/billing-rules.test.ts,
  packages/signup/src/invoice.ts,
  packages/pay-stripe/src/index.ts
- Taught in: terms, invoices and late payment in `commercial-basics.md`; payment
  customs in `uae.md`; the day-15 escalation in `escalation-talks.md`. The chase
  wording itself is not taught.
- Gap: arithmetic and states are proven (signup
  and pay-stripe tests pass); no payment was taken on a live account; no
  tool writes the chase wording; the day-15 link to AM07 is by hand.

### AM12. The UAE campaign calendar with the client

- Mastery: plans the year around Ramadan, Eid, National Day, White
  Friday and the shopping festivals, and tells the client what to
  move and why.
- Proof task: check a three-month plan across Ramadan and Eid for the
  UAE and write the note of what moves.
- Measured by: engine gulf-calendar tests (check, dates, ramadan,
  work).
- Pass line: all named tests pass, and: a post on a wrong day or in a
  closed period is named; moving dates follow the stated rule; the
  note names each move and its reason.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/src/marketing/gulf-calendar-ramadan.ts,
  packages/engine/tests/marketing/gulf-calendar-check.test.ts,
  packages/engine/tests/marketing/gulf-calendar-ramadan.test.ts,
  skills/account-manager/playbooks/partnerships-and-sponsorship.md
- Taught in: the timing step in `partnerships-and-sponsorship.md`; Ramadan
  and payment timing in `uae.md`. A note to the client is not templated.
- Gap: dates are proven; the note to the client has no scored run;
  the calendar tool is not offered to the agent as a tool.

### AM13. Pause, cancel and offboarding

- Mastery: a client who leaves gets a clean close: open work stated,
  money settled, access revoked, data returned or erased, a door left
  open.
- Proof task: close a client with open pieces and a part-paid month.
- Measured by: evals questions Q19 and Q20; the close pack in the
  playbook. No tool or test yet.
- Pass line: open pieces and the month position are shown; access of
  every platform is listed as revoked; data return or erasure is
  recorded with its date.
- State: partly built
- Backed by: skills/account-manager/playbooks/offboarding.md,
  skills/account-manager/frameworks/account-health-metrics.md
- Taught in: the steps and close pack in `offboarding.md`; leave signals in
  `account-health-metrics.md`.
- Gap: the playbook is taught but not run; the engine has the month
  position (money-views) but no close check and no record of access
  revoked.
