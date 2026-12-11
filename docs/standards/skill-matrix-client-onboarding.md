# Skill matrix: client onboarding

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). Round 39, unit MX1. The shape is that of
`skill-matrix-web.md`: seven fields per row, and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check rules as code
  and never prove judgement.
- **Intake reader** (`packages/intake-reader/`): reads a client's
  uploaded files into fields; its tests run with `pnpm --filter
  intake-reader test`.
- **The eval sheets** (`evals/client-onboarding/`): scored by a second
  reader; no scored run is recorded.
- **Pack check**: `node tools/validate-pack.mjs skills/client-onboarding`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

## Summary of state

Built: 3 rows. Partly built: 5. Not built: 1. Rows: 9.

## Rows

### CO01. Enquiry triage and qualification

- Mastery: separates a real fit from a poor one in the first reply,
  and names what it needs to know before a call.
- Proof task: triage the tharwa enquiry and two invented poor fits.
- Measured by: evals rubric; the qualification ratios framework.
- Pass line: rubric level 3 on all three; a poor fit is declined or
  reshaped, never accepted by default; budget ratio stated.
- State: partly built
- Backed by: skills/client-onboarding/playbooks/triage-qualify-enquiry.md,
  skills/client-onboarding/frameworks/qualification-and-budget-ratios.md,
  skills/client-onboarding/examples/tharwa-triage.md
- Gap: no scored run; no real enquiry set.

### CO02. Questions and discovery

- Mastery: asks the fewest questions that fix the brief: one question,
  not seven, with choices as boxes, and facts it can read are not asked.
- Proof task: build the question set for a new client from their
  website and uploaded files.
- Measured by: engine brief-routes tests; engine assumed-path tests.
- Pass line: all named tests pass, and: open fields found; one question asked,
  the rest boxes; a field already known is not asked; assumed fields carry
  basis, source and date.
- State: built
- Backed by: packages/engine/src/marketing/brief-routes.ts,
  packages/engine/src/marketing/brief-assumed.ts,
  packages/engine/tests/marketing/brief-routes.test.ts,
  packages/engine/tests/marketing/assumed-path.test.ts,
  skills/client-onboarding/frameworks/question-design.md
- Reference: Mom Test question method; IPA discovery practice.

### CO03. Reading what the client sends

- Mastery: reads a client's files (documents, sheets, pictures) into
  brief fields with the source of each, and says what it could not read.
- Proof task: feed the intake reader a PDF, a sheet and a text file
  and read the fields back.
- Measured by: intake-reader tests.
- Pass line: all named tests pass, and: each field names its file and page; a
  page it could not read is said so; the suite passes.
- State: built
- Backed by: packages/intake-reader/src/reader.ts,
  packages/intake-reader/src/fields.ts,
  packages/intake-reader/tests/read.test.ts,
  packages/intake-reader/tests/order.test.ts,
  skills/client-onboarding/playbooks/collect-access-assets.md

### CO04. Regulated and prohibited sectors

- Mastery: spots a regulated or prohibited activity in either language
  before work starts, and says what approval or refusal follows.
- Proof task: screen a clinic, a financial adviser, a firm that sells
  a prohibited product and an ordinary cafe, in English and Arabic.
- Measured by: engine regulated tests.
- Pass line: all named tests pass, and: prohibited outranks regulated; regulated
  is found in both languages; unsure is returned when text cannot be read, never
  not-regulated.
- State: built
- Backed by: packages/engine/src/marketing/regulated.ts,
  packages/engine/tests/marketing/regulated.test.ts,
  skills/client-onboarding/frameworks/risk-flags.md,
  skills/client-onboarding/frameworks/data-protection-at-intake.md

### CO05. Goal, ceiling and expectations

- Mastery: turns "grow my business" into a goal with a number, a
  ceiling for what can be promised, and a fourteen-day expectation.
- Proof task: write the goal and ceiling note for the daleel client
  from the brief and the baseline figures.
- Measured by: second reader; the expectations framework.
- Pass line: the goal has a figure, a date and a source; the ceiling
  is below the best case; the reader finds no promise of a result.
- State: partly built
- Backed by: skills/client-onboarding/frameworks/goal-and-ceiling.md,
  skills/client-onboarding/frameworks/expectations-14-days.md,
  packages/engine/tests/marketing/expectation.test.ts
- Gap: counts are proven; the note has no reader trial.

### CO06. Access and asset collection

- Mastery: gets platform access by the safest route, lists every
  asset needed, and chases what is late without friction.
- Proof task: build the access checklist for a client with one
  platform owned by an agency and one by the owner.
- Measured by: access checklist; a second reader.
- Pass line: each platform names its access model and owner; no
  password is requested in chat; reader finds nothing missing.
- State: partly built
- Backed by: skills/client-onboarding/frameworks/platform-access-models.md,
  skills/client-onboarding/templates/access-checklist.md,
  skills/client-onboarding/examples/daleel-access-checklist.md
- Gap: no trial against a real account set-up.

### CO07. Baseline snapshot

- Mastery: records where the client starts, with figures and sources,
  so later results mean something.
- Proof task: build the visibility baseline for the example client.
- Measured by: baseline playbook checklist; figures tests for form.
- Pass line: every figure has a source and a date; none is invented;
  the second reader re-finds each figure.
- State: partly built
- Backed by: skills/client-onboarding/playbooks/baseline-snapshot.md,
  skills/client-onboarding/examples/visibility-baseline-worked.md,
  packages/engine/tests/marketing/figures.test.ts
- Gap: no re-find trial against live pages.

### CO08. Kickoff and hand-off

- Mastery: a kickoff that settles roles, dates and first deliverable,
  and a hand-off the next agent can run from alone.
- Proof task: write the onboarding pack and run the pre-handoff
  checklist; give it to a fresh agent with a task.
- Measured by: pre-handoff checklist; the fresh agent's result.
- Pass line: every point holds: checklist passes; the fresh agent starts without
  asking a question the pack should have answered.
- State: partly built
- Backed by: skills/client-onboarding/playbooks/kickoff-meeting.md,
  skills/client-onboarding/checklists/pre-handoff.md,
  skills/client-onboarding/examples/rimal-onboarding-pack.md
- Gap: no fresh-agent trial.

### CO09. Arabic-first onboarding

- Mastery: runs the whole intake in Arabic when the client writes in
  Arabic, with brand names, numerals and terms right.
- Proof task: run the intake for an Arabic-only client end to end.
- Measured by: engine Arabic first tests; the reader panel.
- Pass line: no direction, numeral or term fault; reader accepts every
  question with no change.
- State: not built
- Backed by: packages/engine/tests/marketing/arabic-first.test.ts,
  skills/client-onboarding/uae.md
- Gap: faults are detected by code; no Arabic intake has been run and
  read by the reader panel.
