# Descriptive statistics, distributions and outliers

Use before any average goes into a report, and whenever one big order,
one viral post or one bad day moves a total. Trap list for readers is in
[analysis traps](../../frameworks/analysis-traps.md); noise limits are in
[signal vs noise](../../frameworks/signal-vs-noise.md).

Decision rule: report the median and a spread beside any mean of money,
time or counts; flag with a robust z-score, never delete without a
written reason and a count.

## Know the shape first
- Order values, revenue per visitor, session time, follower counts and
  views are right-skewed: a few large values pull the mean up. The mean
  of such data describes the total, the median describes the typical
  customer [S6203].
- Rates (conversion, open) are bounded 0 to 1: summarise them as
  summed outcomes over summed base, never as an average of row rates.
- Plot first: histogram on a log axis for money, a box plot by segment.

## Spread and outlier rule
- Rule: robust z = (x - median) / (1.4826 x MAD). Flag when |z| > 3.5.
  The 1.4826 factor makes MAD comparable to a standard deviation for
  normal data [S6205]; the plain z-score is unsafe because the outlier
  itself inflates the mean and standard deviation (masking) [S6203].
- Starting point: 3.5 for 30 or more points; below 12 points use the
  IQR fence (Q1 - 1.5 IQR, Q3 + 1.5 IQR) and read each point by hand.
- Depart: for skewed money, take the log first, then apply the rule;
  on the raw scale the rule flags honest big orders.
- Trap: removing a flagged point because it is inconvenient. A 15,000
  AED order may be a real corporate buyer. Check the order id, the
  customer and the source first; keep it, cap it (winsorise at the 99th
  percentile) or report with and without, and say which.

## Handling choices
- Keep and report both: when the point is real and the question is
  about total revenue.
- Cap (winsorise): when the question is the typical customer and a test
  read must not hinge on one buyer.
- Drop: only for proven errors (test orders, duplicate ids, bot
  traffic), logged in the cleaning record
  ([data cleaning](../../frameworks/data-cleaning-decisions.md)).

## Choosing
- Median and MAD: fits skewed money and small samples; does not fit
  when the total is the question (use the sum).
- Mean and standard deviation: fits roughly symmetric data such as daily
  traffic over a stable month; misleads on order value.
- Log scale then robust z: fits heavy tails; does not fit data with
  zeros (add a stated constant or model zeros apart).
- Trimmed mean (drop 5 percent each end): a middle path when a client
  insists on an average; state the trim.

## Own run on 2026-12-13
Python 3.12 with scipy 1.18 and numpy: 400 invented AED orders from a
lognormal plus three planted corporate orders (9,800; 12,500; 15,000).
Mean 289.7, median 174.0, standard deviation 1,077.6, MAD (scaled)
93.4. Robust z on the raw scale flagged 12 points, nine of them honest
big orders: false alarms. On the log scale it flagged exactly the three
planted ones. Lesson: take logs for money before flagging.
The same rule is in `scripts/stat-checks.mjs outliers`.

Sources: [S6203], [S6205], [S6206].
