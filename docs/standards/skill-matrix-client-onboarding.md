# Skill matrix: client onboarding

Version 2, 2026-12-11 (round 58 finishing pass: a Taught in field per
row). Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill). Round 39, unit MX1. The shape is that of
`skill-matrix-web.md`: eight fields per row, and `built` means a proof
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

Re-marked in round 49 (audit): the engine, marketing, intake-reader,
signup, field-library and reader-panel suites were run and passed.
Ledger 4er stands: no person is in the loop. The pack takes the
client's intake as files, links and notes, with no discovery call; the
kick-off meeting is the account manager's and the pack only prepares
it. `tools.md` says the product has no e-signature; those rows are
judged on the on-screen flow. "Taught in" names the pack files that
teach each row; rows with product code say so.

## Summary of state

Built: 3 rows. Partly built: 9. Not built: 0. Rows: 12.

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
- Taught in: the fit test and decline reasons in
  `triage-qualify-enquiry.md`; cost per result against the goal in
  `qualification-and-budget-ratios.md`; a worked qualify-with-conditions
  in `tharwa-triage.md`.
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
- Taught in: fewest-questions design in `question-design.md`; sector
  and service banks in `question-banks.md`; ask-once or assume in
  `discovery-interview.md`; the route to an answer in `assumed-path.md`.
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
- Taught in: reading the client's files into brief fields in
  `write-client-brief.md` and `collect-access-assets.md`; what the brief
  template holds in `templates/client-brief.md`.
- Gap: the text, sheet and Word reads run keyless and pass (14 tests).
  A scanned page or a picture needs the model; its live test is
  skipped, so that half is proven on recorded answers only.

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
- Taught in: the flags and the hold rule in `risk-flags.md`; licence
  and permits in `uae.md`; what to refuse or route in
  `data-protection-at-intake.md`.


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
- Taught in: number, ceiling and lead definition in
  `goal-and-ceiling.md`; first-fourteen-day expectations in
  `expectations-14-days.md`; the unknown-field route in
  `assumed-path.md`.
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
- Taught in: the access model per platform and the password rule in
  `platform-access-models.md`; the list in
  `templates/access-checklist.md`; chasing in
  `collect-access-assets.md`; a finished list in
  `daleel-access-checklist.md`.
- Gap: no trial against a real account set-up. Fourteen connect-*
  packages hold the link code and tests; none ran on a live account.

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
- Taught in: the three visibility numbers and the tracking check in
  `baseline-snapshot.md`; a finished one in
  `visibility-baseline-worked.md`.
- Gap: no re-find trial against live pages. The projection, rivals
  study and phase-1 page exist (see CO11) but run on recorded data.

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
- Taught in: the kick-off agenda in `kickoff-meeting.md`; the hand-off
  test in `handoff-quality.md`; `pre-handoff.md` and
  `signoff-review.md`; a finished pack in `rimal-onboarding-pack.md`;
  the welcome in `welcome-and-setup.md`.
- Gap: no fresh-agent trial.

### CO09. Arabic-first onboarding

- Mastery: runs the whole intake in Arabic when the client writes in
  Arabic, with brand names, numerals and terms right.
- Proof task: run the intake for an Arabic-only client end to end.
- Measured by: engine Arabic first tests; the reader panel.
- Pass line: no direction, numeral or term fault; reader accepts every
  question with no change.
- State: partly built
- Backed by: packages/engine/tests/marketing/arabic-first.test.ts,
  skills/client-onboarding/uae.md,
  packages/reader-panel/tests/panel.test.ts,
  packages/arabic-check/tests/check.test.ts
- Taught in: language, numerals and message norms in `uae.md`; the
  Arabic welcome in `welcome-and-setup.md`; Arabic fields in
  `templates/client-brief.md`.
- Gap: faults are detected by code (run, pass); the reader panel and
  the machine Arabic checks exist and pass on recorded answers. No
  Arabic intake has been run end to end and read live (waits for the
  key, 4er).

### CO10. Sign-up, terms and first payment

- Mastery: a new client proves an e-mail, accepts the terms, picks a
  tier and pays on a hosted page, with no step a stranger can skip.
- Proof task: run the sign-up flow with a fake mail, a fake payment
  page, a refused payment and a repeated callback.
- Measured by: signup tests; pay-telr and pay-stripe tests.
- Pass line: no order opens without a proven e-mail, accepted terms
  and a verified payment; a repeated callback opens one order; an
  amount that differs is refused.
- State: partly built
- Backed by: packages/signup/src/flow.ts,
  packages/signup/src/gate.ts,
  packages/signup/src/callback.ts,
  packages/pay-telr/src/verify.ts,
  packages/pay-stripe/src/index.ts
- Taught in: the scope and approver check in
  `contract-scope-handoff.md`; counts and rounds in
  `scope-and-rounds.md`; what the product does and does not have in
  `tools.md`. Sign-up and payment are product code, not taught here.
- Gap: signup (21 tests) and pay-telr (28 pass, 1 skipped) pass on
  fakes; no payment was taken on a live Telr or Stripe account; the
  terms text has no legal review and claims none.

### CO11. The study of the field and the client's own start

- Mastery: before any content, reads the client's figures through
  access, the leaders of its field with their strength, and sets
  targets with their basis (4bd phase 1).
- Proof task: build the field record for a clinic in one city, read
  the client's figures, and project profile-visit targets.
- Measured by: field-library tests; engine targets and figures
  tests; the pilot phase-1 page.
- Pass line: every leader has a source and a date; an input with no
  source says "no basis yet" and no number; targets show their sums.
- State: partly built
- Backed by: packages/field-library/src/gather.ts,
  packages/engine/src/marketing/targets-project.ts,
  packages/engine/tests/marketing/targets.test.ts,
  packages/host-prod/src/study.ts,
  packages/pilot/src/page-phase1.ts
- Taught in: the baseline and competitor record in
  `baseline-snapshot.md` and `competitors-and-customers.md`; the
  sign-off check in `signoff-review.md`. Field study and targets belong
  to the strategist and analyst packs.
- Gap: field-library (24) and the engine tests pass on recorded data;
  no live map or platform read; the places carry no handles, so a
  rival's own figures are read only where a handle is given.

### CO12. Trade licence, consent and data at intake

- Mastery: reads a trade licence and the signatory, takes only the
  data the work needs, keeps secrets out of every output, and says
  what it holds.
- Proof task: read a made-up licence, then feed a file that holds a
  password and an instruction.
- Measured by: intake-reader and marketing intake service tests.
- Pass line: every licence field names its page; a secret appears in no
  output; an instruction in a file is kept as words and acted on by
  nothing.
- State: partly built
- Backed by: packages/intake-reader/src/reader.ts,
  packages/marketing/src/marketing/services/intake-licence.ts,
  packages/marketing/src/marketing/services/intake-guard-secrets.ts,
  packages/marketing/tests/marketing/secrets-never.test.ts,
  skills/client-onboarding/frameworks/data-protection-at-intake.md
- Taught in: data taken only for a stated purpose and NDAs in
  `data-protection-at-intake.md`; licence and signatory facts in
  `uae.md`; secrets never kept in `collect-access-assets.md`.
- Gap: the guards pass; the licence read of a scanned page is live
  only; no check that the TRN or licence number matches a register.
