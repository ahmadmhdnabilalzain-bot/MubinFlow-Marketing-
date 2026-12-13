# Pricing models

Verified: 2026-12-06

Use when choosing how to charge, or when a model is failing. Agency
health measures: [agency economics](agency-economics.md).

The amount, whatever the model, is the Costing Analyst's total API
cost for the exact package times five, in AED, rounded up to AED 10.
The model decides how that amount is billed (monthly, in milestones),
not how large it is. No margin of your own; no minimum until the owner
sets one.

## The models and how each fails

| Model | Use when | How it fails |
|---|---|---|
| Retainer | work is ongoing | scope creep, silent drift |
| Project | one outcome, clear end | estimate overrun |
| Time and materials | scope unknown | client fears open bill |
| Performance | clean, owned result | metric gaming, thin base |
| Value-based | result worth a lot | hard to prove value |
| Hybrid | base plus bonus | complexity, disputes |

Practitioner surveys disagree on how common each is: about 60% use
retainers in one survey, with a majority citing retainers as the main
model in others, depending on sample and wording; treat any single
share as a guide only [S2][S7]. [judgment]

For services produced by agents, packages, cost per approved piece and
results-linked fees: [pricing an AI agency](ai-agency-pricing.md).

## Retainer

- Default for ongoing work. Fix deliverable counts, response times and
  report dates; include a monthly hours ceiling as a check, not as a
  billing basis.
- Fails by drift: favours add up. Track actual spend against the
  sheet monthly; the Operations Manager flags 20% over, and a new
  sheet follows. [judgment]
- Minimum term three months, then monthly with 30 days' notice.

## Project

- Fixed fee, milestones, a counted number of revisions, a cut-off date
  after which the project closes.
- Fails by overrun. Ask the Costing Analyst to count expected retries
  in the sheet for first-time work types. [judgment]

## Performance-based

- Use only if the agency controls enough of the result and the result is
  measurable by a source both sides trust (a booked job in the client's
  own system, not a click).
- Structure: base fee from the sheet times five, plus a bonus on a tiered
  target, with a cap. Never a pure commission.
- Fails by gaming and by attribution disputes: lock the definition,
  window and data source in the contract before work starts.
- Never in regulated sectors where outcome promises are restricted.

## Value-based

- Anchor to the client's gain, not hours: fee as a share of incremental
  contribution (10% to 25% is the range practitioners use). Method for
  contribution: [measurement](../../measurement/SKILL.md). [judgment]
- Needs a baseline and an agreed way to measure the increment.
- A few agencies get most revenue this way; most hybrids start from a
  retainer and add a value bonus after six months of data.

## Price increases

- A price moves when a rate or the package moves: the Costing Analyst
  re-estimates and the new total x 5 is the new price. No other
  uplift is added.
- Method: 60 days' written notice with the new sheet's kinds and
  counts; offer alternatives (fewer pieces, a longer term at the old
  price while the rate card allows). [judgment]

## Discounts

Two rules, both plain. The price is the cost sheet times five, with
no minimum package price (4cl). A discount may not take the margin
under the owner's floor: the owner sets it, and `marketingApplyDiscount`
in `proposal-discount.ts` refuses any discount that would, naming the
most that can be given. The floor is a limit on discounts, not a
minimum price.

Trade, never give: shorter payment time, longer term, volume, referral,
case study, always by a new sheet at the changed scope, never a lower
multiplier. A discount recorded as "goodwill" resets the price anchor
for the next renewal.

## Worked mini-example

Fictional: Rimal Roastery asks for a retainer of AED 8,000 for the
full scope, and the sheet times five gives AED 11,000. Offer a smaller
scope (no film, one report) costed by a new sheet at AED 8,000 or
less, or the full scope at AED 11,000 with a three-month term; do not
accept the full scope at AED 8,000.
