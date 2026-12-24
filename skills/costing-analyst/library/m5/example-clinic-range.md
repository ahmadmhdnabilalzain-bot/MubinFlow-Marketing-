# Example: a range for a dental clinic's first inquiry

Verified: 2026-12-14. Fictional business; invented store rows.

A dental clinic in Dubai asks: "what would 20 posts and 2 short films
a month cost?" No brief, no languages stated.

## Class and store

Class 4: scope known in outline, no run counts
([classes](estimate-classes.md)). The counts show the method; we sell
16 or 30 pieces a month. Store rows, all two-language: 9
posts USD 118; 17 posts 205; 30 posts 330. Cost per post 13.1, 12.1,
11.0; median 12.1. Posts: 20 x 12.1 = USD 242, range 200 to 320 at
Class 4's wider band ([analogy](analogy-and-parametric.md)).

## Counted films

Two 30-second films. Text runs 2 x 7.46 = USD 14.92 (token budgets).
Generation: 30 s x 2 takes x 0.20 / 0.9 = 13.33, plus the movement
test 0.28: USD 13.61 each; two: 27.22. Sum of likely values: 242 +
14.92 + 27.22 = USD 284.14.

## Range

Three lines (low / likely / high): posts 200 / 242 / 320; film text
12 / 14.92 / 22; film generation 13.33 (every first make kept) /
27.22 / 30 (a lower pass rate; never a third make). Simulation,
20,000 runs, seed 11 (ran here): P50 USD 291.23; P80 316.61; spread
above the likely sum 32.47, 11.4%.

## Cost at risk

`rebuildSheet` on 284.14: USD 284.14 of cost, no VAT line. P80 cost
316.61 is 11.4% above the sheet, under the
flag line of 20%: the estimate may go.

## Reply (what the client sees)

"We sell 16 or 30 pieces a month, with films of 30 to 45 seconds; a
short brief shows which fits. Which languages would you like?" No cost,
no multiple, no figure. The languages are asked of the client, never
assumed (5bf); this example costs two.

## Non-expert version

The agency guessed from three similar past jobs, then counted the
films, and checked how wrong it could be. Nothing is added for luck.

## Choosing
Use to see a range and cost at risk worked on a ranged sheet; for a
fully quoted sheet no range is needed. Trap: reading the P80 as a
line to add.
