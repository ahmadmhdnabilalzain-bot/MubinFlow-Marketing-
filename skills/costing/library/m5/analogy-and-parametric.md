# Parametric and analogy estimating from past packages

Verified: 2026-12-14

For a new quote the fastest sound estimate is the outcome of similar
past jobs: the outside view [S10408]. Keep a store; use it before
counting runs, and again to check the count.

## The store

One row per closed package, no client names:

    id, service mix, posts a month, film seconds, languages,
    shoot days, cost USD, price AED, month closed

Add a row when a package closes. A row is usable when its sheet was
rebuilt at the current rate card, so old rows are re-priced rather
than compared in old dollars ([refresh](../../playbooks/refresh-rate-card.md)).

## Two methods

- Analogy: pick the nearest past package; scale by the ratio of the
  main driver (posts, seconds, shoot days). Good for the first
  range of an inquiry.
- Parametric: cost per driver unit from several rows: cost per
  film-second, per post, per shoot day. Use the median unit rate
  and its spread for the low and high.

## Rule, start, depart, trap

- Rule: use at least 3 comparable rows; with fewer, say "analogy of
  one" and use Class 4 ([classes](estimate-classes.md)).
- Start: a unit rate from rows within 50% of the new size on the
  main driver.
- Depart: when the new job has a feature the rows lack (a shoot
  where none had one), add that line from the counted sheet.
- Trap: scaling linearly across a big size gap. Fixed costs do not
  scale ([learning and volume](learning-curves.md)).

## Worked

Invented rows, not packages we sell (we sell 12 or 24 pieces a month).
Three closed two-language sheets: 9 posts USD 118; 17 posts
USD 205; 30 posts USD 330 (invented). Cost per post: 13.1; 12.1;
11.0. Median 12.1. A 20-post ask: 20 x 12.1 = USD 242, range USD 220
to 262 (the lowest and highest unit rate). The counted sheet then
confirms or corrects it; a gap above 15% is queried.

## Choosing

- Fits: a first range from an inquiry; a sanity check on a counted
  sheet. Does not fit: a signed price, which comes from the counted
  sheet ([estimate](../../playbooks/estimate-a-package.md)).
- Near alternative: three-point on counted runs
  ([simulation](cost-simulation.md)). Better once run counts exist;
  slower, so the store comes first.
