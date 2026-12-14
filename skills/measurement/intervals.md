# Intervals for the numbers clients ask about

Verified: 2026-12-14. Formulas read from NIST and the package
documentation, each run once today; sources are tagged.

Use when a client needs a range, not a point: the effect of a
promotion by branch, a lift against break-even, a survey of a small
membership, a share from a small panel. Wording of the verdict is in
[small and noisy results](small-sample-decisions.md). Two-group rate
tests are in [test statistics](test-statistics.md).

## Map

- Lines 21-53: difference of differences.
- Lines 54-84: lift interval against break-even.
- Lines 85-112: finite populations, partial samples.
- Lines 113-132: a proportion from a small panel.
- Lines 133-155: exact small-n table, detection sample size.
- Lines 156-174: capture-recapture.
- Lines 175-190: what usually goes wrong.

## A difference of differences

Question: "the promotion ran in some branches; how many extra sales
did it add, and how sure are we?"

1. Take the change in the treated group (after minus before) and the
   change in the comparison group. The difference of the two changes
   is the estimate [S115].
2. It rests on parallel trends: without the promotion both groups
   would have moved by the same amount. Check at least eight weeks of
   earlier data for the two groups; if they were already drifting
   apart, the estimate is biased [S311].
3. For counts, treat each of the four cells as roughly Poisson: its
   variance is its count [S321]. The cells are independent, so the
   variance of the estimate is the sum of the four counts. Standard
   error = square root of that sum; interval = estimate plus or minus
   1.96 times it [judgment: textbook rule for independent counts].
4. Report the estimate, the interval, and the assumption.

Worked case (Marsa Fitness, fictional): joins per month in three
branches with a free-trial offer 300 before, 340 after; in three
branches without it 280 before, 292 after. Estimate (340 - 300) -
(292 - 280) = 28. Standard error = square root of (300 + 340 + 280 +
292) = 34.8. Interval 28 plus or minus 68 = -40 to +96. Verdict: not
shown; about 28 more joins is the best guess and zero is not ruled
out. Next steps: a longer pre-period, weekly data in place of one
month, or randomise the branches next time.

If the groups differ in size, compare rates or use the ratio form:
expected after = before x (comparison after / comparison before). The
interval is wider than the Poisson figure when branches differ for
reasons other than chance, so call it a floor on the noise.

## A lift interval against a break-even

Question: "the holdout says extra revenue of X, range Y to Z; do we
keep spending?"

1. Write the break-even before reading the interval: incremental
   revenue needed = spend / contribution margin; equivalent to the
   break-even ROAS in [unit economics](unit-economics.md).
2. Put the point estimate and both ends of the interval on the same
   scale as the break-even, in AED of incremental contribution:
   incremental revenue x margin - spend.
3. Read the three cases:
   - whole interval above break-even: keep and scale with checks;
   - whole interval below: cut to the level the evidence supports;
   - interval spans break-even: the test cannot decide; choose the
     reversible action (hold spend, extend the test, shrink the
     budget by a step) and say what the extra weeks would resolve.
4. Check what the holdout measured: the share of people held out
   scales the result up to the whole audience; late orders need the
   cooling-off window the plan set; a click-through attribution
   window in the baseline is not incremental.

Worked case (Zahra Bakery, fictional): spend AED 25,000, margin 35
percent, so break-even incremental revenue is AED 71,429 (break-even
ROAS 2.86). Test result: AED 36,000 extra revenue, interval AED
10,000 to 62,000. Incremental contribution after spend: -12,400
(point), -21,500 (low), -3,300 (high). The whole interval is below
break-even: the campaign loses money on the first order even at its
best case. Check repeat purchases before a full cut; if repeat
contribution is unmeasured, cut a step and re-test [judgment].

## Finite populations and partial samples

A survey of n people out of a population of N is more precise than
the usual formula says, because the sample is a large share of the
whole. The standard error of a proportion is multiplied by the finite
population correction, square root of ((N - n) / (N - 1)). Apply it
only when the sample is about 5 percent of N or more, the aim is to
describe this existing population (the members, not "customers like
them") and the sample is a random draw [S322].

Worked case (Dar Loyalty Club, fictional): 150 members, 60 randomly
chosen, 33 say yes: 55 percent. Standard error 6.4 points; correction
square root of (90 / 149) = 0.78; corrected 5.0 points. Interval:
45.2 to 64.8 percent corrected; 42.4 to 67.6 uncorrected. The Wilson
interval gives 42.5 to 66.9 percent without the correction [S310].

Partial samples (answers from the keen only) are a different problem:
no formula repairs a sample that chose itself. Report the response
rate; give the worst-case range, assuming every non-responder would
answer the opposite way; and say the interval holds only for a random
sample. If 60 answered out of 150 asked, 33 yes means between 33 / 150
= 22 percent and (33 + 90) / 150 = 82 percent are bounded by the data
alone [judgment].

Stated intent is not purchase. Quote "said they would buy", never
"will buy"; real conversion of stated intent is lower and varies by
category [judgment].

## A proportion from a small panel

Under about 30 people, the normal interval fails: it can run below 0
or above 100 percent. Use the Wilson interval, which NIST gives with
its formula and recommends for virtually all n and p; its lower limit
cannot be negative [S310][S18000]. Run today on 8 of 12: 39.1 to 86.2
percent:

centre = (p + z^2 / 2n) / (1 + z^2 / n); half-width = z x square root
of (p(1 - p)/n + z^2 / 4n^2) / (1 + z^2 / n); z = 1.96.

Worked case: 8 of 12 panel members prefer design B: 67 percent.
Wilson interval 39 to 86 percent; an exact (Clopper-Pearson) interval
is wider, 35 to 90 percent [S323]. Say "between about four in ten and
nearly nine in ten": this is no evidence that B is preferred by most.
Answers from around 100 people settle a two-way preference at plus
or minus 10 points [judgment]; with fewer, state the interval below.

Zero out of n: use the rule of three, upper limit about 3 / n
([test statistics](test-statistics.md)). Under 10 events, state the
count, not the percentage.

## Exact small-n intervals and detection sample size

Exact (Clopper-Pearson) 95 percent intervals, in percent, for k
events of n; computed from the beta quantiles on 2026-12-14 and every
cell matched [S323]:

| n | 0 events | 1 | 2 | 3 | half (n/2) |
|---|---|---|---|---|---|
| 5 | 0-52 | 1-72 | 5-85 | 15-95 | 5-85 (k=2) |
| 10 | 0-31 | 0-45 | 3-56 | 7-65 | 19-81 |
| 20 | 0-17 | 0-25 | 1-32 | 3-38 | 27-73 |
| 30 | 0-12 | 0-17 | 1-22 | 2-27 | 31-69 |

Use the Wilson interval above for a quick figure and this table when
n is under 30 and the count is 0 to 3. Zero events in n: the upper
limit is about 3 / n at 95 percent.

Sample size to see a rare event at least once: with a share q of
people having it, n = ln(1 - c) / ln(1 - q) for confidence c. At
c = 0.95: q 0.30 gives 9, q 0.20 gives 14, q 0.10 gives 29, q 0.05
gives 59 [judgment]. Use it to say how many cases a check needs before
"none found" means anything.

## Capture-recapture: how many are there in all

Question: two lists or two samples each caught part of a group; how
big is the group? Count a, the first list; b, the second; m, found on
both. Plain form (Lincoln-Petersen): total = a x b / m. Small-sample
form (Chapman 1951): total = (a + 1)(b + 1) / (m + 1) - 1, which is
defined when m is 0 and is less biased when m is small. The package
documentation names Petersen, Chapman and the Ricker variant (Chapman
without the final minus 1) and cites Krebs (1989) [S18005].

Worked case (fictional): 40 customers in the CRM export, 30 in the
loyalty list, 12 in both. Plain: 40 x 30 / 12 = 100. Chapman: 41 x 31
/ 13 - 1 = 96.8, about 97. Both lists are lower bounds: the group is
at least 58 (40 + 30 - 12 distinct people seen).

It holds only if the two catches are independent and each person is
equally likely to be caught. If people on one list tend to be on the
other, the total is understated; say so and give the seen count as the
floor [judgment]. With m under 5 give a range, not one figure.

## Choosing

- Counts before and after, treated against comparison, parallel
  history: difference of differences. A single changed branch with no
  comparison: do not use it; say "not measurable".
- A decision against a break-even: the lift interval in AED. A plain
  "is it up?" question: the interval alone.
- A survey of a known small population drawn at random: the finite
  correction. Self-selected answers: the worst-case range, never the
  correction.
- Under 30 people or 0 to 3 events: the exact table. Otherwise Wilson,
  not the plain normal form, which can fall below 0 percent [S18000].
- Two lists that overlap: Chapman. It does not suit lists that share a
  source (both from one CRM): the total is understated, so give the
  seen count as the floor.

## Failure modes

- A percentage from a handful of people printed without the count.
- An interval taken from the platform's dashboard that ignores how the
  audience was drawn.
- Applying the finite correction to a sample that chose itself.
- Reading a wide interval as "no effect".
