# Discounts, ladders by cost and disguised discounts

Verified: 2026-12-13. Read when a client asks for a reduction for volume,
a longer term, early payment or a bundle; when a tier or term ladder is
built; or when a request looks like a discount under another name. The
rule stands: price is the owner's fixed price; no discount, no
margin test, no "goodwill" credit (4ch, 4bh); a request for less is
answered with a smaller package at its own fixed price ([price rule](
price-rule.md), [price ladder and cuts](price-ladder-and-cuts.md)). This
file shows why, builds the ladders that are allowed, and finds the
discounts that hide.

Map: "What a discount costs" for the arithmetic; "Ladders from the cost
curve" for term, volume and bundle ladders; "Disguised discounts" for
the audit; "Choosing" for which ladder fits.

## What a discount costs

Rule: a discount of d on a price with margin m must be paid back by
more volume of the same work. The extra volume needed to keep the same
gross profit is d / (m - d); this is arithmetic, not a sourced figure.

- With a margin on the sheet of 80% of price (m = 0.8, for example
  AED 1,000 of cost on a AED 5,000 price, 4hj). A 10% discount needs
  0.10 / 0.70 = 14.3% more volume. 20% needs 33%; 30% needs 60%; 50%
  needs 167%. The discount is still refused (4ml).
- Run it: `node scripts/price-research.mjs breakeven --margin 0.8
  --discount 0.1` returns 0.1429.
- Use the contribution margin, not the sheet margin, once overheads and
  non-API costs are counted. At m = 0.5 after overheads, 10% needs 25%
  more volume, 20% needs 67%.
- A discount that cannot be recovered (d at or above m) returns infinity
  from the script: say so.

When to depart: the arithmetic is shown to the client only when it asks
why no discount is given; the answer stays "a smaller package at its own
the owner's fixed price". Trap: the volume does not come. A client promising
more work next quarter is a forecast; a discount given today is a fact. The rule
keeps the fact out and prices the forecast when it arrives, from its own sheet.

## Ladders from the cost curve

Prices fall with scale only where the sheet falls. The cost lines that
fall are real, and each is written onto the sheet:

- **One-off set-up** (brand kit read, voice and style set, first
  templates) spread over more periods.
- **Batch runs** where the plan sets the same asset in several formats
  (see [resolution and resizes](resolution-and-resizes.md)).
- **Reused assets** from earlier periods, where the client's licence
  allows reuse.

Method for a term ladder, six steps:

1. List the sheet lines; mark each one-off or monthly.
2. For each term (1, 3, 6, 12 periods) build a sheet: one-off lines
   once, monthly lines times the periods.
3. Price each sheet alone: the owner's fixed price.
4. Divide each price by its periods and show price a period.
5. State the cause of every fall: "set-up spread", never "volume".
6. Check coherence below; send the table to the managing director.

Worked case (fictional, invented sheet): Dar Al Hadiqa Cafes needs a
content programme. One-off set-up AED 1,200; run AED 2,400.

- 1 period: sheet 3,600; price 18,000.
- 3 periods: sheet 8,400; price 42,000; 14,000 a period.
- 6 periods: sheet 15,600; price 78,000; 13,000 a period.
- 12 periods: sheet 30,000; price 150,000; 12,500 a period.

One period of the 12-period term costs 30.6% less than the 1-period
one. That is the set-up cost spread, not a discount: the run line is
the same AED 12,000 in every term. Each term is paid in advances, one
for each period, with no cancellation (4ea), so the spread is safe.

Coherence checks (all must pass):

- A longer term never prices a period below the run line alone
  (here 12,000).
- Price a period falls only by the set-up spread; if it falls more, a line
  is missing from the longer sheet.
- A tier's price a piece may fall with scale only if its sheet a piece
  does; a rise with no addition is a decoy ([price ladder and cuts](
  price-ladder-and-cuts.md)).

Volume ladder (more pieces a period): same method. Count batch lines
once; price the larger package on its own sheet.

Bundle (two services): one sheet with the shared one-off lines once;
price the owner's fixed price. The saving against two separate sheets is real
only for the shared lines; show them.

## Who approves

There is no approver for a discount because none is given. The costing
analyst issues each variant's sheet; the managing director signs the
ladder and the reply. Nothing goes to the owner (4gi). A request that
asks for approval of a "special price" gets the nearest variant in the
same reply.

## Disguised discounts

Every free addition is a discount equal to its share of the sheet: a
free item adding X to a sheet of S is a discount of X / S (price moves
by 5X, on a price of 5S). Audit each ask below by that
rule:

- **Longer payment terms**: cost of money. 75 days at 9% a year is
  about 1.85% of the amount (`term-cost --days 75 --rate 0.09`); 90
  days about 2.2%. Payment in advance stays final, so decline and offer
  an advance for each period, raised 30 days ahead.
- **A second free revision round**: the cost of a round on the sheet; at
  a round of 20% of the sheet it is a 20% discount. One round is
  included (4ea); more is a change order.
- **Free change orders** ("small tweaks"): each is a discount of its own
  sheet; log and bill.
- **Price lock for a year**: a lock on a sheet whose rates may rise
  (model prices, permits) is a call option given free. Decline; the
  price holds for the fixed term and is re-estimated at renewal.
- **Scope creep**: a count that drifts above the SOW; stop at the count.
- **Free pitch or diagnostic**: a discount on the first period; refuse
  free spec work; the managing director's spec-work policy governs.
- **Goodwill credit**: resets the price anchor at renewal; none is given.
- **Most-favoured pricing**: promises to match the lowest the owner's fixed
  price among clients; decline; each package has its own sheet.

Audit method: for each ask, estimate the added cost X, divide by the
sheet S, and write the result as a percentage; if the percentage is above
zero, it is a discount and the answer is a priced variant.

## Choosing

References are ideas; the brief decides.

- **Term ladder**: fits a service with real set-up cost (a content
  programme, a site care plan). Misfit: a one-off job; there is nothing
  to spread.
- **Variants of scope**: fits a budget limit (answer with a smaller
  package at its own price). Misfit: a client who has the money and wants
  the full scope.
- **Bundle**: fits a client buying two services that share set-up
  (brand kit and social). Misfit: unrelated services; no shared line.
- **Volume ladder**: fits a client whose batch sizes grow (more formats
  of the same asset). Misfit: a client whose volume is new work each
  time; every piece is its own sheet.
- **Decline with a way forward**: fits a "20% off or we leave" demand;
  the reply names the smaller package; the managing director's
  hold-or-concede test decides how firmly.
