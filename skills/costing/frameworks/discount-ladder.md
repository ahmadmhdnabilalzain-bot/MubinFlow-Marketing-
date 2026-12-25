# Discounts, ladders by cost and disguised discounts

Verified: 2026-12-20. Read when a client asks for a reduction for volume,
a longer term, early payment or a bundle; when a tier or term ladder is
built; or when a request looks like a discount under another name. The
rule stands: no discount, no margin test, no "goodwill" credit (4ch,
4bh); pricing is parked (4qq, 4qy), so a request for less is answered
with a smaller package, never a lower price ([price rule](price-rule.md),
[price ladder and cuts](price-ladder-and-cuts.md)). This file builds
the cost ladders that are allowed and finds the discounts that hide.

Map: "Ladders from the cost curve" for term, volume and bundle ladders;
"Disguised discounts" for the audit; "Choosing" for which ladder fits.

## Ladders from the cost curve

The cost of making falls with scale only where the sheet falls. The cost
lines that fall are real, and each is written onto the sheet in USD:

- **One-off set-up** (brand kit read, voice and style set, first
  templates) spread over more periods.
- **Batch runs** where the plan sets the same asset in several formats
  (see [resolution and resizes](resolution-and-resizes.md)).
- **Reused assets** from earlier periods, where the client's licence
  allows reuse.

Method for a term ladder, five steps:

1. List the sheet lines; mark each one-off or monthly.
2. For each term (1, 3, 6, 12 periods) build a sheet: one-off lines
   once, monthly lines times the periods.
3. Divide each sheet's total by its periods and show cost a period.
4. State the cause of every fall: "set-up spread", never "volume".
5. Check coherence below; send the table to the Managing Director,
   who passes it to the owner with the sheets; the owner sets prices.

Coherence checks (all must pass):

- A longer term never costs a period below the monthly lines alone.
- Cost a period falls only by the set-up spread; if it falls more, a
  line is missing from the longer sheet.
- A rise with no added work is a decoy ([price ladder and cuts](
  price-ladder-and-cuts.md)).

Volume ladder (more pieces a period): same method. Count batch lines
once; cost the larger package on its own sheet. Bundle (two services):
one sheet with the shared one-off lines once; the saving against two
separate sheets is real only for the shared lines; show them.

## Who approves

There is no approver for a discount because none is given. The costing
analyst issues each variant's sheet; the Managing Director signs the
ladder and the reply. A request that asks for a "special price" gets
the nearest variant in the same reply.

## Disguised discounts

Every free addition is a discount equal to its share of the sheet: a
free item adding X to a sheet of S is a discount of X / S. Audit each
ask below by that rule:

- **Longer payment terms**: cost of money. Payment in full in advance
  stays final (4qs), so decline.
- **A third round**: the cost of a round on the sheet. Two rounds are
  included for website or logo, one on a social piece; there is no
  further round (4rk).
- **Free new orders** ("small tweaks"): each is a discount of its own
  sheet; log it as an order.
- **Price lock for a year**: a lock on a sheet whose rates may rise
  (model prices, permits) is a call option given free. Decline.
- **Scope creep**: a count that drifts above the order; stop at the count.
- **Free pitch or diagnostic**: refuse free spec work; the Managing
  Director's spec-work policy governs.
- **Goodwill credit**: resets the price anchor at renewal; none is given.
- **Most-favoured pricing**: decline; each package has its own sheet.

Audit method: for each ask, estimate the added cost X, divide by the
sheet S, and write the result as a percentage; if it is above zero, it
is a discount and the answer is a smaller variant.

## Choosing

- **Term ladder**: fits a service with real set-up cost (a content
  programme). Misfit: a one-off job; there is nothing to spread.
- **Variants of scope**: fits a budget limit (answer with a smaller
  package). Misfit: a client who has the money and wants the full scope.
- **Bundle**: fits a client buying two services that share set-up.
  Misfit: unrelated services; no shared line.
- **Decline with a way forward**: fits a "20% off or we leave" demand;
  the reply names the smaller package.
- **Trap**: a discount dressed as a term, a bundle or a "founding
  client" rate. The audit above catches it. The free script shows why
  it is declined: the command `breakeven --margin 0.8 --discount 0.1`
  of scripts/price-research.mjs returns the 14.3% more volume a 10%
  discount would need.
- **Rule**: no discount is offered; only a falling cost shown on the
  sheet changes a figure. Start with the term ladder. Depart only on
  a written scope change, never on a demand.
