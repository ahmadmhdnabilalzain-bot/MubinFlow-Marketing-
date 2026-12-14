# Example: Rimal gift-box launch, schedule risk run

Verified: 2026-12-13

Invented client: Rimal Roastery. A Ramadan gift-box launch is due on
working day 20. This is the run that the
[schedule risk file](schedule-risk-simulation.md) quotes.

## The plan (days: optimistic, most likely, pessimistic)

- brief: 1, 2, 4
- shoot: 3, 4, 9 (after brief)
- copy: 3, 4, 7 (after brief)
- page: 5, 8, 15 (after copy)
- approve: 2, 3, 8 (after shoot and page)
- ads: 2, 3, 5 (after approve)

Saved as JSON (`{"tasks":[{"id":"brief","o":1,"m":2,"p":4}, ...]}`).

## What was run

`node scripts/schedule-sim.mjs rimal.json --seed 1 --runs 10000
--due 20`, output unedited:

```
single-point finish (most likely values): day 20
50% confidence: day 23.9
80% confidence: day 26.3
90% confidence: day 27.7
chance of finishing by the due day: 7%
critical in 100% of runs: brief
critical in 100% of runs: copy
critical in 100% of runs: page
critical in 100% of runs: approve
critical in 100% of runs: ads
critical in 0% of runs: shoot
```

## Reading it

- The single-point plan says day 20 (2 + 4 + 8 + 3 + 3). Only 7 per
  cent of runs finish by then. The date is a hope, not a plan.
- The 80 per cent day is 26.3: a reserve of 6.3 days over the
  single-point finish. Promise day 27 (85 per cent at day 27 in the
  same run) or cut the risk.
- The shoot is never critical: the page path (copy then page) is
  longer. Money spent speeding the shoot buys nothing.
- Brief, copy, page, approve and ads sit on the longest path in every
  run. The widest spread is the page: 5 to 15 days.

## The lever: narrow the page

Split the page into a template build (5, 7, 10) after the copy is
approved, with the Arabic page cloned from the English one. Run
again with that one change:

```
single-point finish (most likely values): day 19
50% confidence: day 21.9
80% confidence: day 23.8
90% confidence: day 24.8
chance of finishing by the due day: 17%
critical in 100% of runs: brief
critical in 100% of runs: copy
critical in 100% of runs: page
critical in 100% of runs: approve
critical in 100% of runs: ads
critical in 0% of runs: shoot
```

The 80 per cent day falls from 26.3 to 23.8 (2.5 days) and the chance
of day 20 rises from 7 to 17 per cent. The date still cannot be
promised at day 20; the right promise is day 24 or 25.

## What this run does not model

The designer and the web builder are one person in this example:
if the page is slow, approval prep is slow. The script treats tasks
as independent, so add a day to the 80 per cent figure. Another seed
(2) gave 26.4 for the 80 per cent day; read to half a day.
