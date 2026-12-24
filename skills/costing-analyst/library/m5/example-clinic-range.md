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

Two 8-second films. Text runs 2 x 7.46 = USD 14.92 (token budgets).
Generation: 8 s x 0.20 / 0.9 = USD 1.78 each; two: 3.56. Sum of
likely values: 242 + 14.92 + 3.56 = USD 260.48.

## Range

Three lines (low / likely / high): posts 200 / 242 / 320; film text
12 / 14.92 / 22; film generation 3 / 3.56 / 8 (rejects up to a second
retry). Simulation, 20,000 runs, seed 11 (ran here):
P50 USD 272.43; P80 297.69; spread above the likely sum 37.21, 14.3%.

## Cost at risk

`rebuildSheet` on 260.48: USD 260.48 of cost, no VAT line. P80 cost
297.69 is 14.3% above the sheet, under the
flag line of 20%: the estimate may go.

## Reply (what the client sees)

"For the 30-piece package in the two languages you name, the
outline is here; a brief fixes the scope, and the price is shown before
you pay." No cost, no
multiple, no figure. The languages are asked of the client, never
assumed (5bf); this example costs two.

## Non-expert version

The agency guessed from three similar past jobs, then counted the
films, and checked how wrong it could be. Nothing is added for luck.

## Choosing
Use to see a range and cost at risk worked on a ranged sheet; for a
fully quoted sheet no range is needed. Trap: reading the P80 as a
line to add.
