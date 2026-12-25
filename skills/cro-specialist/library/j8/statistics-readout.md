# Playbook: the statistics read-out, from raw counts to a verdict

Trigger: a test has reached its planned end, a platform shows a ratio
warning, or a client asks "did it win?". Output: a one-page read-out for
the `experiment-plan` file. Effort: 1 to 2 hours.

Map: steps from "Steps"; the gate from "Quality gate"; the hand-in from
"Hand-in".

## Inputs

The signed experiment plan (metric, rule, end date), raw counts per arm by
day, device and source, the pre-period metric if CUPED was planned, and
the tool's own report. Methods: [sample-ratio
diagnosis](sample-ratio-diagnosis.md), [CUPED](cuped-worked.md),
[Bayesian reading](bayesian-reading.md), [sequential
testing](sequential-testing.md). Script:
[check-experiment-stats.mjs](../../scripts/check-experiment-stats.mjs).

## Steps

1. Confirm the stopping rule matches the plan. Done when the plan's rule
   and the read date are in the file. If the test stopped early outside
   the rule, label it exploratory.
2. Run the ratio check on raw counts; cut by device and day if it fails.
   Done when the script's output is pasted.
3. If the ratio fails below 0.001, stop; name the cause; do not read the
   result. Between 0.001 and 0.01, read only as provisional.
4. Compute the difference with its interval; if CUPED was planned, show
   raw and adjusted side by side.
5. If the plan was Bayesian, add chance and expected loss; if sequential,
   use the tool's sequence, not a manual p-value.
6. Check guardrails at their written thresholds.
7. Write the verdict in the allowed words: "supported", "not supported",
   "inconclusive: interval from x to y". Never "almost significant".
8. Log the learning: what to try next and what not to repeat.

## Quality gate

- The ratio check and its output are in the file, on raw counts.
- Every number has its interval; point estimates stand alone nowhere.
- The method named in the plan is the method used; no switch.
- A large lift (over 20% relative on a mature page [judgment]) has a
  Twyman note:
  tracking, ratio and novelty rechecked.
- Guardrails read; segments labelled leads.
- Wins are valued at the interval's low end.
- No client or customer names in any shared file.

## Hand-in

A one-page read-out: plan summary, ratio output, difference and interval,
method, guardrails, verdict, value at low end, next test.

## Failure modes

Reading before the ratio check; switching from fixed to Bayesian after
the data lean the wrong way; dropping a segment to fix the ratio; quoting
chance to win without loss; summing wins at their points.
