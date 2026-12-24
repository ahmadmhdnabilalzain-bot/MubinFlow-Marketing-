# Worked example: a typical figure (invented client)

Method: [claims](../frameworks/specificity-proof-claims.md), "Quoting a
typical figure", steps 6 to 8. Client: Fresh Fold Laundry, Sharjah.
Period: 1 October to 30 November 2026, 20 orders in the sample. A boiler
failed from 12 to 25 October, the disrupted fortnight. All invented.

## Step 6: every order placed, not only those delivered

Hours from order to return. Two orders were never delivered (cancelled
after 72 and 96 hours); one more in the fortnight (120). Apply by reading
`scripts/typical-figure.mjs`:

| Base | Orders | Median | 90th percentile | Share above median |
|---|---|---|---|---|
| Placed, whole period | 20 | 31 h | 90 h | 50% |
| Delivered only | 17 | 30 h | 84 h | 41% |
| Placed, outside the fortnight | 15 | 28 h | 72 h | 47% |
| Delivered, outside the fortnight | 13 | 26 h | 36 h | 46% |

The warm number, 26 hours with a tail of 36, is the last row: delivered
only and the bad fortnight gone. The customer meets the first row.

## Step 7: splits

Evening orders (after 18:00) ran a median 34 h against 28 h for
mornings; the area splits did not differ. The worst split is evenings.

## Step 8: the bad spell

Leaving 12 to 25 October out is cherry-picking unless the line gives
its dates and the figure with and without it. It does here.

## The line that survives

"Typical turnaround 31 hours across every order placed, 1 October to 30
November 2026; 28 hours outside 12 to 25 October, when our boiler failed.
Of 20 orders 3 were never delivered; 9 in 10 of the other 17 came
back within 84 hours."

Dropped: "Back in a day, every time." It rests on delivered orders only.
