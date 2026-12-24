# Skill matrix: the costing analyst

Version 2, 2026-12-11 (round 58 finishing pass).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill), 4ml (no price is cost times a number; prices are the
owner's) and 4cl (no minimum price). The shape is the one in
`skill-matrix-web.md`; read its "How to read it".

## How to read it

Eight fields per row: Mastery, Proof task, Measured by, Pass line,
State, Taught in (the pack files that teach it), Backed by, and
Gap for any row not built. `built` means a proof
could be run today with the tool named and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`.
Reference standards are public methods, read for technique only.

Tools named here:

- **proposal price** (`packages/engine/src/marketing/proposal-price.ts`):
  the owner's fixed price, pass-through at cost. It holds no
  discount floor.
- **proposal discount** (`proposal-discount.ts`): refuses every
  discount (`no-discount`); the margin is a measure, never a price.
- **rate table and cost parts** (`rates-table.ts`, `cost-parts.ts`,
  `cost-spread.ts` beside it): dated rate rows, stale-row faults, the
  spread of shared cost by largest remainder.
- **agency margin** (`agency-margin.ts`): price over cost, by piece and
  client.
- **run costs** (`tools/run-costs.mjs`): what runs cost, by role,
  document and stage, from run logs.
- **A provider page set**: the provider price pages the pack lists in
  `skills/costing-analyst/sources.md`, read on the day.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

Round 49 (audit): the engine suite
(129 files, 2568 tests), the marketing suite (146 files, 1760 tests),
signup (21) and `node --test tools/run-costs.test.mjs` (2) were run
and passed; the rows below were re-read against their pass lines.

## Summary of state

Built: 4 rows. Partly built: 8. Not built: 0. Rows: 12.

## Rows

### K01. Price from the owner's table, cost for the margin

- Mastery: the selling price is the owner's fixed price, never worked
  from the API cost; cost is summed in whole fils, with no minimum, and
  every line of the sheet adds to it, to show the margin and flag a
  cost over half the price. The
  engine refuses every discount; there is no floor.
- Proof task: price a salon (website, logo, social package 1) from a
  fixture cost sheet; show the fixed prices, the cost and the margin,
  and add one resize per extra platform to the cost.
- Measured by: the proposal price function and its tests.
- Pass line: each price equals the table's price to the fil; the cost
  adds up with 0 fils lost or gained across lines; an item not in the
  table is refused `no-price`.
- State: built
- Taught in: SKILL.md (principle 5), frameworks/method-and-formula.md,
  frameworks/pass-through-lines.md,
  frameworks/price-rule.md
- Backed by: packages/engine/src/marketing/proposal-price.ts,
  packages/engine/tests/marketing/proposal.test.ts,
  skills/costing-analyst/frameworks/method-and-formula.md
- Gap: none for the arithmetic.
- Reference: the owner's fixed price table (4hj, 4ho, 4hq, 4ml).

### K02. Rate card and its age

- Mastery: every unit price comes from the provider's own page, dated,
  and a stale or unknown rate is refused, never guessed.
- Proof task: load a fixture rate table with one old row and one
  missing row and query both.
- Measured by: the rate table and cost parts faults, with tests.
- Pass line: the missing rate answers "not known" with no figure; the
  row older than the stale limit is named as stale; 0 invented rates.
- State: built
- Taught in: frameworks/rate-card.md, playbooks/refresh-rate-card.md
- Backed by: packages/engine/src/marketing/rates-table.ts,
  packages/engine/src/marketing/cost-parts.ts,
  packages/engine/tests/marketing/rates-table.test.ts,
  packages/engine/tests/marketing/cost-parts.test.ts,
  skills/costing-analyst/frameworks/rate-card.md
- Gap: none for the table. Reading the live price page is row K03.

### K03. Reading a provider price page

- Mastery: finds the current price on the provider's own page, with
  its unit, its date and any free allowance kept apart from the rate.
- Proof task: read the price pages of five providers on the day and
  fill the card; compare with the account's estimate where one exists.
- Measured by: web-read of the page; the provider's estimate call.
- Pass line: 5 of 5 rates carry a unit, a date and an address; the
  rates equal the estimate call's figure where one exists.
- State: partly built
- Taught in: tools.md, sources.md, playbooks/refresh-rate-card.md
- Backed by: packages/web-read/src/read.ts,
  skills/costing-analyst/sources.md,
  skills/costing-analyst/playbooks/refresh-rate-card.md
- Gap: no run against five live pages; no comparison with the
  estimate call; pages that need a login are not readable.
- Reference: each provider's published pricing page.

### K04. Cost of a media piece

- Mastery: costs a picture, a film and a voice line from the model,
  length and retries, with the reject rate stated.
- Proof task: cost 10 pictures and a 15 second film at a stated
  retry rate from fixture rates.
- Measured by: cost parts and the cost sheet checklist.
- Pass line: parts add to the row total with 0 difference; retries
  are shown as their own line; a row with a part missing is refused.
- State: partly built
- Taught in: frameworks/retries-and-rejects.md, frameworks/token-budgets.md,
  frameworks/deliverable-to-service-map.md
- Backed by: packages/engine/src/marketing/cost-parts.ts,
  packages/engine/tests/marketing/cost-parts.test.ts,
  skills/costing-analyst/frameworks/retries-and-rejects.md,
  skills/costing-analyst/checklists/cost-sheet-checks.md
- Gap: the parts add up and a part missing or stale is refused
  (tests pass). No test or code shows retries as their own line or
  applies a reject rate; that is written by hand. The retry rate is a
  stated assumption. Downgraded from built in round 49.

### K05. Shared and fixed cost

- Mastery: account work and fixed cost spread over the lines in
  proportion to each line's cost, adding exactly to the whole.
- Proof task: spread a month of review cost over four package lines.
- Measured by: the spread function and its tests.
- Pass line: shares add to the whole with 0 fils over or short; the
  same input gives the same shares twice; an empty set of lines spreads nothing.
- State: built
- Taught in: frameworks/shared-and-fixed-costs.md
- Backed by: packages/engine/src/marketing/cost-spread.ts,
  packages/engine/tests/marketing/cost-spread.test.ts,
  skills/costing-analyst/frameworks/shared-and-fixed-costs.md
- Gap: none for the arithmetic.
- Reference: the largest remainder method of apportionment.

### K06. Packages and the post mix

- Mastery: costs a whole package from the client's plan, with each
  post type, platform and resize at its own cost.
- Proof task: cost the three example packages and a mixed month.
- Measured by: the cost sheet checklist and a second reader who
  recomputes from the same rates.
- Pass line: the second reader's total equals the sheet to the fil
  for 3 of 3 packages; every line names its rate and date.
- State: partly built
- Taught in: playbooks/estimate-a-package.md, playbooks/cost-the-post-mix.md,
  playbooks/estimate-from-an-inquiry.md,
  frameworks/service-route-lines.md, examples/, templates/,
  checklists/cost-sheet-checks.md
- Backed by: skills/costing-analyst/playbooks/estimate-a-package.md,
  skills/costing-analyst/playbooks/cost-the-post-mix.md,
  skills/costing-analyst/examples/package-daily.md,
  skills/costing-analyst/templates/review-cost-sheet.md
- Gap: the sheet is a template filled by the agent. Code sizes what a
  budget holds from the stored records (plan-size, plan-sizing: 17
  engine tests and the marketing sizing tests pass) but does not
  write the package's cost sheet, and no recompute trial has run.

### K07. Currency and rounding

- Mastery: dollars to dirhams at a stated rate and date, rounded once,
  at the end, in the way the pack states.
- Proof task: convert a 30 line sheet and total it two ways.
- Measured by: a second reader's recomputation.
- Pass line: rounded once; the two totals differ by 0 fils; the rate
  and its date are on the sheet.
- State: partly built
- Taught in: frameworks/currency-and-rounding.md, uae.md
- Backed by: skills/costing-analyst/frameworks/currency-and-rounding.md,
  packages/engine/src/marketing/money-views.ts
- Gap: the conversion exists and is exact: `marketingUsdToFils` turns
  provider cost times a factor into fils, half up, in one step, and
  returns null past what money holds (plan-size tests pass; the meter
  records each call from the day's rate). The rate itself and its
  date are entered by hand; no rate is read from a source.

### K08. Variance against actual spend

- Mastery: compares what a month cost with what the sheet said, finds
  the line that moved, and says whether the rate or the use changed.
- Proof task: compare a fixture run log with its sheet for one month.
- Measured by: tools/run-costs.mjs and its tests.
- Pass line: the run cost totals by role, document and stage equal the
  log to the micro-dollar; every line over 10 percent is named.
- State: partly built
- Taught in: playbooks/monthly-variance-check.md, tools.md
- Backed by: tools/run-costs.mjs, tools/run-costs.test.mjs,
  skills/costing-analyst/playbooks/monthly-variance-check.md
- Gap: the tool reads cost; it does not compare with a sheet or flag a
  10 percent move. The marketing meter records each paid call in
  dirhams once and settles a piece to the fil (meter tests pass), so
  actuals per client exist; no code sets them against the estimate.

### K09. Margin and the owner's view

- Mastery: shows price over cost by piece and client, and tells the
  owner which work earns and which does not.
- Proof task: compute margin for a fixture month of sales and cost.
- Measured by: the agency margin function and its tests.
- Pass line: margin per piece and per client add to the month's total
  with 0 fils difference; a cost of another client, a bad price and
  a double sale
  are each refused.
- State: partly built
- Taught in: frameworks/price-rule.md
- Backed by: packages/engine/src/marketing/agency-margin.ts,
  packages/engine/tests/marketing/agency-margin.test.ts,
  skills/costing-analyst/playbooks/monthly-variance-check.md
- Gap: no trial on a real month; no agent tool exposes the margin
  function, so the pack teaches the reading and the proof is the
  engine's.

### K10. What the client is charged: tiers, month and VAT

- Mastery: the client's price is a week times 30 over 7, floored, with
  lines, boosting and services adding to a total and 5 percent VAT
  taken once, in whole fils.
- Proof task: price a tier month and a boosting sum; add VAT; split
  the invoice.
- Measured by: signup money tests; engine money-views tests.
- Pass line: lines, boosting, services and VAT agree to the fil; no
  float drift; net plus tax equals gross.
- State: built
- Taught in: frameworks/client-price-and-vat.md, uae.md
- Backed by: packages/signup/src/money.ts,
  packages/signup/src/tiers.ts,
  packages/signup/tests/parts.test.ts,
  packages/engine/src/marketing/money-views.ts,
  packages/engine/tests/marketing/money-views.test.ts
- Gap: none for the arithmetic. The tier prices and the fixed table are
  compared by the quote check. Only the two monthly content package prices
  are told (4uk, 4vf); the week-based tier formula is older code.

### K11. Media rates and reach planning

- Mastery: plans paid reach from the rate for a thousand people, a
  click or a result, by platform and segment, and refuses a rate that
  gives neither.
- Proof task: work reach from impressions, from clicks, and from a row
  that gives neither; keep two segments apart.
- Measured by: engine rates-table tests; the targets tests.
- Pass line: impressions work at all three rates; a rate giving neither
  is refused; segments never mix; a lapsed quote is refused.
- State: partly built
- Taught in: frameworks/media-rates.md,
  frameworks/pass-through-lines.md
- Backed by: packages/engine/src/marketing/rates-reach.ts,
  packages/engine/src/marketing/rates-table.ts,
  packages/engine/tests/marketing/rates-table.test.ts,
  skills/uae-media-buying/SKILL.md
- Gap: the tests pass on fixture rates; no UAE platform rate
  is read from a live page or quote; no rate is checked against the
  buying pack's ranges.

### K12. Agency price benchmarks for the UAE

- Mastery: knows what UAE agencies and freelancers charge for each
  service, so a package is neither under the floor nor out of the
  market, and says so with sources.
- Proof task: place the five-platform retainer against three
  published UAE price ranges.
- Measured by: none yet.
- Pass line: every benchmark has a source, a date and a unit; the
  package is placed above, inside or below the range with the figure.
- State: partly built
- Taught in: frameworks/uae-benchmarks.md
- Backed by: skills/costing-analyst/sources.md
- Gap: taught from two dated tier X pages; no reading tool and no
  placement check. One page behind a sign-in was not read.
