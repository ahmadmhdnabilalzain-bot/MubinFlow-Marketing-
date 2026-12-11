# Skill matrix: the costing analyst

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill), 4ch (price is five times API cost) and 4cl
(no minimum price). The shape is the one in `skill-matrix-web.md`;
read its "How to read it".

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
State, Backed by, and Gap for any row not built. `built` means a proof
could be run today with the tool named and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`.
Reference standards are public methods, read for technique only.

Tools named here:

- **proposal price** (`packages/engine/src/marketing/proposal-price.ts`):
  the cost sheet times five, pass-through at cost, discount floor.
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
has seen the proof work (4en). Today no row has had that step. The
engine tests were read, not run, in the sandbox that wrote this file
(no dependencies installed); the lead re-runs them.

## Summary of state

Built: 4 rows. Partly built: 5. Not built: 0. Rows: 9.

## Rows

### K01. Price from cost

- Mastery: the selling price is five times the API cost, in whole
  fils, with no minimum, and every line of the sheet adds to it.
- Proof task: price a 12 post package from a fixture cost sheet and
  add one resize per extra platform.
- Measured by: the proposal price function and its tests.
- Pass line: total equals 5 times the sheet to the fil; 0 fils lost
  or gained across lines; a piece with no cost is refused.
- State: built
- Backed by: packages/engine/src/marketing/proposal-price.ts,
  packages/engine/tests/marketing/proposal.test.ts,
  skills/costing-analyst/frameworks/method-and-formula.md
- Gap: none for the arithmetic.
- Reference: the cost-plus pricing method, with the owner's own
  multiplier (4ch).

### K02. Rate card and its age

- Mastery: every unit price comes from the provider's own page, dated,
  and a stale or unknown rate is refused, never guessed.
- Proof task: load a fixture rate table with one old row and one
  missing row and query both.
- Measured by: the rate table and cost parts faults, with tests.
- Pass line: the missing rate answers "not known" with no figure; the
  row older than the stale limit is named as stale; 0 invented rates.
- State: built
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
- State: built
- Backed by: packages/engine/src/marketing/cost-parts.ts,
  packages/engine/tests/marketing/cost-parts.test.ts,
  skills/costing-analyst/frameworks/retries-and-rejects.md,
  skills/costing-analyst/checklists/cost-sheet-checks.md
- Gap: none for the sum. The retry rate is a stated assumption.

### K05. Shared and fixed cost

- Mastery: account work and fixed cost spread over the lines in
  proportion to each line's cost, adding exactly to the whole.
- Proof task: spread a month of review cost over four package lines.
- Measured by: the spread function and its tests.
- Pass line: shares add to the whole with 0 fils over or short; the
  same input gives the same shares twice; an empty set of lines spreads nothing.
- State: built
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
- Backed by: skills/costing-analyst/playbooks/estimate-a-package.md,
  skills/costing-analyst/playbooks/cost-the-post-mix.md,
  skills/costing-analyst/examples/package-daily.md,
  skills/costing-analyst/templates/review-cost-sheet.md
- Gap: the sheet is a template filled by the agent; no code builds it
  from a plan and no recompute trial has run.

### K07. Currency and rounding

- Mastery: dollars to dirhams at a stated rate and date, rounded once,
  at the end, in the way the pack states.
- Proof task: convert a 30 line sheet and total it two ways.
- Measured by: a second reader's recomputation.
- Pass line: rounded once; the two totals differ by 0 fils; the rate
  and its date are on the sheet.
- State: partly built
- Backed by: skills/costing-analyst/frameworks/currency-and-rounding.md,
  packages/engine/src/marketing/money-views.ts
- Gap: no conversion function; the rate source is read by hand.

### K08. Variance against actual spend

- Mastery: compares what a month cost with what the sheet said, finds
  the line that moved, and says whether the rate or the use changed.
- Proof task: compare a fixture run log with its sheet for one month.
- Measured by: tools/run-costs.mjs and its tests.
- Pass line: the run cost totals by role, document and stage equal the
  log to the micro-dollar; every line over 10 percent is named.
- State: partly built
- Backed by: tools/run-costs.mjs, tools/run-costs.test.mjs,
  skills/costing-analyst/playbooks/monthly-variance-check.md
- Gap: the tool reads cost; it does not compare with a sheet or flag a
  10 percent move.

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
- Backed by: packages/engine/src/marketing/agency-margin.ts,
  packages/engine/tests/marketing/agency-margin.test.ts,
  skills/costing-analyst/playbooks/monthly-variance-check.md
- Gap: no trial on a real month; the pack does not yet tell the
  costing analyst to call this function, so the proof is the engine's.
