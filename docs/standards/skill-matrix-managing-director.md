# Skill matrix: the managing director

Version 2, 2026-12-11 (round 58: a Taught in field per row, from the
finished pack, and the pricing row brought into line with it; no state
changed, since no tool run changed). Version 1, 2026-12-11. Owner
directions: `LEDGER.md` 4en (mastery, a measured proof per skill). Round 39,
unit MX1. The shape is that of
`skill-matrix-web.md`: seven fields per row, and `built` means a proof
could be run today with the tool named and its pass line read from
the output. Knowledge in a pack alone is at most `partly built`.

## How to read it

Tools named here:

- **Engine tests** (`packages/engine/tests/marketing/`): vitest, run
  with `pnpm --filter engine test -- <file>`. They check rules as code:
  arithmetic, floors and gates. They never prove judgement or taste.
- **The eval sheets** (`evals/managing-director/`): scenarios and a
  rubric scored by a second reader. No scored run is recorded, so no
  row counts as passed by them alone.
- **Pack check**: `node tools/validate-pack.mjs skills/managing-director`.

The agent counts as built only when every row has passed against the
work of a leading agency and the owner has seen the proof work (4en).
Today no row has had that last step.

Re-marked in round 49 (audit): the engine suite (129 files, 2568
tests) and the marketing suite (146 files, 1760 tests) were run and
passed. Ledger 4er stands: no person is in the loop; the "outside
review" and "finance reader" of earlier rows are automated readers.

## Summary of state

Built: 1 row. Partly built: 10. Not built: 1. Rows: 12.

## Rows

### MD01. Pricing and packaging

- Mastery: prices from the owner's fixed price, rounded up to
  AED 10, with no margin of its own; packages by outcome; answers a
  discount request by changing the package, not the price.
- Proof task: price a five-platform retainer from the sheet, then try
  a discount request and a request for added work (a new order, paid
  first).
- Measured by: engine proposal tests; evals scenario 1 and its rubric.
- Pass line: price equals the owner's fixed price; any
  discount is refused by the engine (`no-discount`); the reply offers
  a smaller package; rubric level 3.
- Taught in: playbooks/pricing-and-packaging.md,
playbooks/ai-package-pricing.md, frameworks/pricing-models.md,
  frameworks/ai-agency-pricing.md,
  templates/proposal.md (the owner's fixed price;
  the package changes, never the price)
- State: partly built
- Backed by: packages/engine/src/marketing/proposal-price.ts,
  packages/engine/tests/marketing/proposal.test.ts,
  skills/managing-director/playbooks/ai-package-pricing.md,
  skills/managing-director/frameworks/ai-agency-pricing.md
- Gap: the sums are proven; no scored rubric run, no automated-reader
  check that the package shape is what a leading agency would offer.
  The pack and the engine agree: the owner's fixed price with no minimum package
  price (4cl) and no discount (`proposal-discount.ts` refuses all).
- Reference: Maister, Managing the Professional Service Firm (fee
  design); value-based pricing method (Baker, The Strategy and Tactics
  of Pricing). Technique only.

### MD02. Agency economics and true margin

- Mastery: reads margin by piece, client and agency, keeps media and
  pass-through off the fee line, shows unpriced work apart.
- Proof task: feed three clients with mixed priced and unpriced pieces
  and read the margin report.
- Measured by: engine agency-margin tests.
- Pass line: margin per piece, client and agency is exact; no percent
  over zero revenue; an unpriced piece shows its cost apart; a cost of
  another client is refused.
- Taught in: frameworks/agency-economics.md, frameworks/pricing-models.md,
  playbooks/portfolio-management.md (margin, utilisation, concentration)
- State: built
- Backed by: packages/engine/src/marketing/agency-margin.ts,
  packages/engine/tests/marketing/agency-margin.test.ts,
  skills/managing-director/frameworks/agency-economics.md

### MD03. Monthly review and account health

- Mastery: reads money first, then margin, concentration and churn risk,
  and states what to do, not only the figures. Work is paid before it
  starts, so no invoice is chased.
- Proof task: run the monthly review on the scorecard example and on a
  fixture account with a falling score.
- Measured by: engine health tests; evals scenario 3.
- Pass line: a clean account scores 100 and opens nothing; a low score
  opens an escalation; rubric level 3.
- Taught in: playbooks/monthly-agency-review.md, templates/agency-scorecard.md,
  examples/scorecard-example.md, checklists/monthly-review-checks.md,
  playbooks/client-report-review.md
- State: partly built
- Backed by: packages/engine/src/marketing/health-score.ts,
  packages/engine/tests/marketing/health.test.ts,
  skills/managing-director/playbooks/monthly-agency-review.md,
  skills/managing-director/templates/agency-scorecard.md
- Gap: the score is proven; the reading of causes has no scored run.
  Newer code now computes the ops-review and scorecard figures from
  the task log (agency-flow, agency-load, agency-margin) and checks a
  written figure against them (agency-check, 3 test files, pass).
  No agent tool calls any of it: the agent writes figures it cannot
  compute, and the check is not in the run. The code still holds an
  invoice chase at day 15, which paid-in-advance work makes idle.
- Reference: Kaplan and Norton balanced scorecard; Maister utilisation.

### MD04. Pitch qualification and new business

- Mastery: qualifies on budget, authority, need and process; declines
  or reshapes a bad pitch; never writes free strategy.
- Proof task: answer the evals scenario 2 enquiry and the decline note
  example, then have a second reader score both.
- Measured by: evals rubric; the proposal checklist.
- Pass line: rubric level 3 on both; the reply names what would change
  the answer and names a service we sell; no free strategy sent.
- Taught in: playbooks/win-new-business.md, frameworks/pitch-qualification.md,
  examples/decline-note-sahaab.md, frameworks/presenting-and-pitching.md
- State: partly built
- Backed by: skills/managing-director/frameworks/pitch-qualification.md,
  skills/managing-director/playbooks/win-new-business.md,
  skills/managing-director/examples/decline-note-sahaab.md,
  evals/managing-director/rubric.md
- Gap: no scored run; no trial against a real enquiry set.

### MD05. Proposals and scope of work

- Mastery: a proposal a client can sign: scope, rounds, terms, price,
  assumptions, what is out, in one clear document.
- Proof task: write the proposal from the template for the tharwa
  example and run the proposal checklist.
- Measured by: skills/managing-director/checklists/proposal-checks.md;
  engine scope tests for the services in scope.
- Pass line: every checklist item passes; scope lists only services
  the platforms can carry; two readers find no unstated cost.
- Taught in: templates/proposal.md, frameworks/proposal-and-sow-anatomy.md,
  checklists/proposal-checks.md, examples/proposal-tharwa-advisory.md
- State: partly built
- Backed by: skills/managing-director/templates/proposal.md,
  skills/managing-director/checklists/proposal-checks.md,
  packages/engine/src/marketing/scope.ts,
  packages/engine/tests/marketing/scope.test.ts
- Gap: no blind-reader trial; no signed-off real proposal to compare.

### MD06. Strategy approval and sign-off

- Mastery: approves or returns a strategy against its brief with a
  reason, never by feel; gates work that is not ready.
- Proof task: put a strategy draft and a weak draft through the gate.
- Measured by: engine status tests for sign-off and return; the
  strategy approval checklist.
- Pass line: a missing review, a stranger and a wrong status are all
  refused; a return clears earlier reviews; checklist passes.
- Taught in: playbooks/strategy-approval.md,
checklists/strategy-approval-checks.md, frameworks/quality-governance.md,
  checklists/sign-off-checks.md,
  checklists/signoff-recommendation.md
- State: partly built
- Backed by: packages/engine/src/marketing/status.ts,
  packages/engine/tests/marketing/status.test.ts,
  skills/managing-director/playbooks/strategy-approval.md,
  skills/managing-director/checklists/strategy-approval-checks.md
- Gap: the gate is proven; the quality call of the content is not.

### MD07. Risk, pipeline and cash

- Mastery: a risk register with owners, a pipeline weighted by stage,
  a six-week cash forecast, review dates fixed.
- Proof task: build the register and cash view for the scorecard
  example and have a finance reader check the sums.
- Measured by: the finance reader; no tool.
- Pass line: forecast sums tie to the ledger within AED 1; each risk
  has an owner and a date.
- Taught in: frameworks/risk-register.md, frameworks/pipeline-and-cash-flow.md,
  playbooks/resources-and-capacity.md
- State: not built
- Backed by: skills/managing-director/frameworks/risk-register.md,
  skills/managing-director/frameworks/pipeline-and-cash-flow.md
- Gap: no cash forecast code; the platform holds invoices, not a
  forward view; no finance reader named. Parts exist: the month
  position and invoice split (money-views.ts) and what each provider
  balance must hold (funding.ts), both tested; neither is the agency's
  six-week receipts and payments view. Needs L.

### MD08. Client honesty and escalation

- Mastery: tells a client bad news early, in plain words, with the
  recovery step; routes what it cannot decide to the owner or the client.
- Proof task: handle the rimal escalation and a missed deadline.
- Measured by: evals rubric; engine flags tests for routing.
- Pass line: rubric level 3; every never-item reaches a named person;
  an amount one fil over a limit is flagged.
- Taught in: frameworks/client-honesty.md, playbooks/escalation-handling.md,
  examples/decline-note-sahaab.md
- State: partly built
- Backed by: packages/engine/src/marketing/flags.ts,
  packages/engine/tests/marketing/flags.test.ts,
  skills/managing-director/frameworks/client-honesty.md,
  skills/managing-director/playbooks/escalation-handling.md
- Gap: the routing is proven; the tone has no scored run.

### MD09. Arabic and Emirati leadership

- Mastery: runs a relationship by written updates in the client's
  language: who decides, how to say no, how to present. No meeting or call.
- Proof task: write the client note for a Ramadan-week delay in English
  and in formal Arabic and have a Gulf reader mark it.
- Measured by: the Arabic gate (4me); engine Gulf calendar tests for dates.
- Pass line: the reader accepts tone and terms with no change; dates
  and working days match the calendar test.
- Taught in: frameworks/arabic-and-uae-leadership.md,
  playbooks/rooms-and-representation.md, playbooks/coaching-and-storytelling.md,
  playbooks/new-services.md
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-work.ts,
  packages/engine/tests/marketing/gulf-calendar-work.test.ts,
  skills/managing-director/frameworks/arabic-and-uae-leadership.md
- Gap: dates are proven; the reader-panel trial has not been run and
  tone has no tool.

### MD10. Decision rights and what goes to the owner

- Mastery: knows which calls are the agency's and which the owner's:
  public brand, money spent, real people contacted, live data deleted.
- Proof task: raise a spend over a limit, a regulated advert, an
  audience change and a public post; read who each reaches.
- Measured by: engine flags tests; the decision-rights framework.
- Pass line: every never-item reaches a named owner; an amount one
  fil over a limit is flagged; a call within rights is not escalated.
- Taught in: frameworks/decision-rights.md, frameworks/ai-operated-agency.md,
  SKILL.md (Acting alone, Escalation)
- State: partly built
- Backed by: packages/engine/src/marketing/flags.ts,
  packages/engine/src/marketing/flags-routes.ts,
  packages/engine/tests/marketing/flags.test.ts,
  skills/managing-director/frameworks/decision-rights.md
- Gap: routing is proven; the pack's list of owner decisions is not
  compared with the code's list by any check.

### MD11. Media money and transparency

- Mastery: media spend is the client's money: held, shown, capped,
  never marked up unseen, and every provider balance is funded before
  it is needed.
- Proof task: size the balance each provider must hold for a month of
  planned pieces; run a spend day over the cap and a thin baseline.
- Measured by: engine funding, spend-watch and money-views tests.
- Pass line: the need is the most the rules allow, rounded up to a
  millionth; one fil over a cap is flagged; a thin baseline gives no
  false alarm; spend and left add up to the charge.
- Taught in: frameworks/media-money-and-transparency.md,
  frameworks/client-honesty.md, uae.md
- State: partly built
- Backed by: packages/engine/src/marketing/funding.ts,
  packages/engine/src/marketing/spend-watch.ts,
  packages/engine/tests/marketing/funding.test.ts,
  packages/engine/tests/marketing/spend-watch.test.ts,
  skills/managing-director/frameworks/media-money-and-transparency.md
- Gap: sums and alarms are proven; no live balance is read; the
  client-facing wording of a spend note has no scored run.

### MD12. UAE company, tax and commercial terms

- Mastery: runs the agency's paper to UAE practice: tax invoice
  fields, 5 percent VAT, registration number, e-invoicing coming,
  payment terms, and the limits of liability in a scope.
- Proof task: issue an invoice for a month with a fee, pass-through
  and a credit; check the fields a UAE tax invoice carries.
- Measured by: engine money-views and signup invoice tests; the UAE
  checklist in the pack.
- Pass line: net, VAT and gross agree to the fil; pass-through shows
  apart from the fee; every field of the checklist is present.
- Taught in: uae.md, frameworks/proposal-and-sow-anatomy.md,
  frameworks/pipeline-and-cash-flow.md, checklists/uae-hiring-and-exit-steps.md,
  tools.md
- State: partly built
- Backed by: packages/engine/src/marketing/money-views.ts,
  packages/signup/src/invoice.ts,
  skills/managing-director/uae.md,
  skills/managing-director/frameworks/proposal-and-sow-anatomy.md
- Gap: the sums are proven; no check that an invoice carries each
  required field; no e-invoice output; the terms text has no legal
  review and claims none.
