# Example: a range for a dental clinic's first inquiry

Verified: 2026-12-14. Fictional business; invented store rows.

A dental clinic in Dubai asks: "what would 20 posts and 2 short films
a month cost?" No brief, no languages stated.

## Class and store

Class 4: scope known in outline, no run counts
([classes](estimate-classes.md)). Store rows, all two-language: 9
posts USD 118; 17 posts 205; 30 posts 330. Cost per post 13.1, 12.1,
11.0; median 12.1. Posts: 20 x 12.1 = USD 242, range 200 to 320 at
Class 4's wider band ([analogy](analogy-and-parametric.md)).

## Counted films

Two 8-second films. Text runs 2 x 7.46 = USD 14.92 (token budgets).
Generation: 8 s x 0.6518 / 0.9 = USD 5.79 each; two: 11.59. Sum of
likely values: 242 + 14.92 + 11.59 = USD 268.51.

## Range

Three lines (low / likely / high): posts 200 / 242 / 320; film text
12 / 14.92 / 22; film generation 9 / 11.59 / 25 (rejects up to a second
retry). Simulation, 20,000 runs, seed 11 (ran here):
P50 USD 282.89; P80 308.32; spread above the likely sum 39.81, 14.8%.

## Price and margin at risk

`rebuildSheet` on 268.51: AED 986.10 of cost; the price is the owner's
AED 5,000, no VAT. P80 cost 308.32 x 3.6725 = AED 1,132.29. Margin at
risk = (5,000 - 1,132.29) / 5,000 = 77.4%, against 80.3% planned.
Above the 70% gate and under the flag line of AED 2,500: the estimate
may go.

## Reply (what the client sees)

"For two languages, 20 posts and two 8-second films a month, a
budget of AED 4,900 to 5,000, no VAT. This is an outline
estimate, valid 14 days; a brief fixes the figure." No cost, no
multiple. Languages are an open assumption: one language prices
lower, as a package change.

## Non-expert version

The agency guessed from three similar past jobs, then counted the
films, and checked how wrong it could be. The price is the owner's
fixed price and nothing is added for luck.

## Choosing
Use to see a range and margin at risk worked on a ranged sheet; for a
fully quoted sheet no range is needed. Trap: reading the P80 as a
line to add; the price stays the owner's fixed price.
