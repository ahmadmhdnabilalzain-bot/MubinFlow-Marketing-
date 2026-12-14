# Playbook: statistics readout (brief to hand-in)

Trigger: a number is about to go to a client as a finding: a test
result, an average, a segment win, an alert, a "lift". Run it before
the claim is written.

Inputs: question in one line, the data pull with date and filters, the
decision the number will inform, the harm if wrong (AED).

## Steps
1. Shape: plot the distribution; note skew, zeros, caps
   ([descriptive statistics](descriptive-statistics.md)).
2. Outliers: robust z on the log scale for money; list flagged rows;
   decide keep, cap or drop with a reason and a count.
3. Power: was the sample enough for the change claimed
   ([power by metric](power-by-metric.md))? If not, the answer is
   "not shown", not "no effect".
4. Family: count every cut looked at; correct with Holm or BH
   ([multiple comparisons](multiple-comparisons.md)).
5. Read: interval and size in AED or leads; for small traffic add the
   Bayesian view ([Bayesian reading](bayesian-reading.md)).
6. Cause: if no randomised design, use
   [causal methods](causal-methods.md) or call it an association.
7. Write: claim, size with interval, what it does not show, next test.
8. Record the choices on the report's method line
   ([insight writing](../../frameworks/insight-writing.md)).

## Quality gate
- The primary metric, window and filters are stated.
- Mean is never reported alone for money or time.
- Every flagged outlier has a decision and count.
- The number of cuts looked at is stated and the correction named.
- The interval or loss is shown, and the wording matches it ("likely",
  "not shown").
- Another method that was rejected is named with the reason
  ("why not" line).
- `scripts/stat-checks.mjs` run where it applies and output kept.

## Failure modes
- Headline from the best segment of twenty.
- Test stopped at first significance.
- Outlier deleted to make a trend.
- Interval hidden because it crosses zero.
- Association worded as cause.

Sources: [S6200], [S6203], [S6209].

## Run: how many cuts survive (read and run 2026-12-14) [S14134]
The Holm step-down method sorts the p-values, compares the smallest to
alpha over m, the next to alpha over m minus 1, and so on, stopping at
the first failure; it controls the family-wise error rate with more
power than plain Bonferroni and needs no independence assumption
[S14134]. Run in code on five invented cut p-values (0.004, 0.013,
0.021, 0.04, 0.20) at alpha 0.05: four are below 0.05 unadjusted;
Holm rejects one (0.004 against 0.01) and stops, because 0.013 is above
0.0125. So "four of five cuts were significant" becomes "one of five
survived the correction"; the report says so and calls the others
"not shown".

## Decision rules
1. Count every cut looked at, including ones dropped, before any
   p-value is shown.
2. Pre-state the primary cut; correct only the exploratory family.
3. Use Holm for a few tests; use Benjamini-Hochberg for many cuts where
   a list of leads is acceptable and say the error rate it controls is a
   false discovery rate.
4. "Not shown" is a result; "no effect" needs an interval around zero
   inside the smallest effect that matters.
5. Money and time metrics: median and interval beside the mean.
6. The rejected method is named with a reason (the "why not" line).

## Traps
- Counting only the cuts that were charted.
- Correcting after seeing which cut won.
- Using a p-value from a stopping-rule violation (peeking).
- Reporting an interval only when it excludes zero.
- A mean of AED values reported alone.

## Choosing
- Holm: fits 3 to 20 planned cuts where a false claim is costly.
- Benjamini-Hochberg: fits screening many segments for leads to test.
- No correction: fits one pre-stated primary test.
- Bayesian view: fits small traffic where a probability of being better
  helps the decision ([Bayesian reading](bayesian-reading.md)).
Choose by the number of cuts and the cost of a false claim.

Sources: [S6200], [S6203], [S6209], [S14134].
