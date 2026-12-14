# Bayesian reading of a test: worked tables

Verified: 2026-12-14; GrowthBook's statistics page re-read that day
[S18120]: the prior mean is the best guess of the effect, the prior
variance is the confidence in it, and the default prior is improper.
Read to report a test as "chance to win" and
"expected loss", or when a client or tool uses those words. Fixed-horizon
rules stay in [test statistics](../../frameworks/test-statistics.md); the
sequential option is in [sequential testing](sequential-testing.md).

Decision rule: a Bayesian readout is allowed only when the stopping rule,
the prior and the loss threshold are written in the experiment plan before
launch. "Chance to win" alone never decides; the expected loss in points
of the metric does.

## What the numbers mean

With a flat prior (Beta(1,1)) each arm's rate has a Beta posterior:
conversions + 1 and misses + 1. Two outputs matter:

- Chance B beats A: the posterior probability that B's true rate is higher.
- Expected loss of choosing B: the average amount, in points of the metric,
  you give up if B is in fact worse. Choose when this is below the
  smallest change the client cares about [judgment].

GrowthBook's default prior is improper and has no effect; a stated prior
can be set, and its variance is your confidence before the test [S8411].
A prior is a claim; write the source (past tests of the same page) or
leave it flat.

## Worked table (own run on 2026-12-14)

Control 5.0%, variant 5.5% (a 10% relative lift), equal arms, flat prior,
computed with `scripts/check-experiment-stats.mjs bayes`:

| Per arm | Chance B beats A | Loss if B chosen | Loss if A chosen |
|---|---|---|---|
| 1,000 | 69.1% | 0.199 pt | 0.698 pt |
| 2,000 | 76.0% | 0.100 pt | 0.599 pt |
| 5,000 | 86.9% | 0.030 pt | 0.529 pt |
| 10,000 | 94.3% | 0.008 pt | 0.508 pt |
| 20,000 | 98.8% | 0.001 pt | 0.501 pt |

Reading: the same observed lift grows from "a coin lean" to "near
certain" only with traffic. At 2,000 an arm, choosing B risks 0.1 point
while the data lean to B; if a loss under 0.05 point is acceptable
[judgment], this test needs about 3,500 an arm, not 20,000.

Quick case: 120 of 2,000 against 140 of 2,000 (6.0% against 7.0%):
chance 90.0%, loss if B chosen 0.0004, loss if A chosen 0.0104 (that is
0.04 and 1.04 points). Verdict: lean to B; the cost of being wrong is
small, so ship if B is cheap and reversible, wait if B is a rebuild.

## Bayesian does not remove peeking

Own run, A/A tests (no true difference, 5% rate, looks every 500 per arm,
ten looks, 400 trials): stopping at the first chance above 95% or below 5%
declared a winner in 32% of tests; at 99% or 1% it was 10%. A posterior
read at every look inflates false winners as a p-value does. Fixes: fix
the horizon and read once; or use a high bar plus a minimum run of two
whole weekly cycles; or use [sequential testing](sequential-testing.md).

## Method

1. Write in the plan: metric, prior (flat unless sourced), threshold
   (chance and loss), minimum run (two weekly cycles, see test
   statistics), end date.
2. Run [sample-ratio diagnosis](sample-ratio-diagnosis.md) first.
3. Read chance and expected loss together, with the interval of the
   difference.
4. Starting point: ship B when chance is at least 95% and expected loss
   is below the agreed point, after the minimum run [judgment].
5. When to depart: a reversible copy change may use a lower chance
   (80%) if loss is tiny; a price or checkout change keeps 95% and a
   guardrail read.

## Choosing

- Bayesian readout fits: a team that wants "how likely and how costly",
  small stakes, many small tests, a tool that offers it (GrowthBook
  does).
- It does not fit: a client who needs a fixed yes or no for a contract,
  or a regulator-facing claim; use a fixed-horizon interval.
- Why: Bayesian outputs depend on the prior and the stopping rule, which
  must be written; a fixed test is simpler to audit.

## Trap

Reading 94% as "6% chance of being wrong about everything". It is the
probability that B is better, given the prior; it says nothing about how
big the gain is. Also: an informative prior chosen after seeing the data.
Failure modes: peeking daily, no loss threshold, a tool's default prior
unread, reporting chance without the interval.

Needs the owner: any paid platform engine. Free: GrowthBook
self-hosted and the script in this pack.
