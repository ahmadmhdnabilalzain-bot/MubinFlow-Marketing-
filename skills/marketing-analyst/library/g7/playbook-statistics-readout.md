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
