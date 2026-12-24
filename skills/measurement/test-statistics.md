# Test statistics

Verified: 2026-12-14 (formulas re-run, sources re-read). The
mathematics is stable; the platform rules
quoted in other files are not.

Use when sizing, running or judging any test (page, creative, subject
line, audience), or when reading a change in a rate or a count. Do not
use for a cause question that has no test design; see
[incrementality](incrementality.md).

The agency tool is `packages/experiment-stats`: frequentist and
Bayesian readouts (`readout`), sample-ratio check
(`sampleRatioMismatch`), sequential testing (`sequentialLooks`), CUPED
(`cuped`) and a sample-size planner (`sampleSizeProportion`,
`daysNeeded`). How to read its output:
[reading results](reading-method-results.md).

Decisions on small or early results, verdict wording and noisy rules:
[small and noisy results](small-sample-decisions.md). Ranges:
[intervals](intervals.md). Tests in flight, unequal audiences and
split data: [reading test data](reading-test-data.md).

## Map

- Lines 35-53: plain-words vocabulary.
- Lines 54-112: how big a test must be.
- Lines 113-152: how to judge a result.
- Lines 153-176: peeking and stopping rules.
- Lines 177-211: many metrics or variants.
- Lines 212-241: broken split (SRM).
- Lines 242-276: other traps.
- Lines 277-287: decision template.

## Vocabulary a client can follow

- **Significance level (alpha)**: the false-positive rate you accept;
  5 percent is the usual choice. The **p-value** is the probability of
  data at least this extreme if there is truly no difference [S121]. It
  is not the probability that the result is a fluke or that the variant
  is better; a p-value does not measure effect size or importance, and a
  threshold alone should not decide [S102].
- **Power**: the chance of detecting a real effect of a stated size;
  80 percent is the usual design value [S122].
- **Minimum detectable effect (MDE)**: the smallest difference the test
  is designed to detect; it is the delta in the sample-size formula
  [S97]. Choose it from the business: the smallest lift that would pay
  for the change.
- **Confidence interval**: a 95 percent interval describes how often the
  method covers the truth over many repeats; it is not a 95 percent
  chance that this one interval contains it [S123]. Report the interval
  with the lift.

## Sample size

For two equal groups, per group [S97][S99][S100] (NIST sets one-
proportion sizes from alpha, beta and the gap to detect [S18006]):

n = (z_alpha/2 + z_power)^2 x [p1(1-p1) + p2(1-p2)] / (p1 - p2)^2

with z_alpha/2 = 1.96 for a two-sided 5 percent test [S101], and z_power
= 0.8416 for 80 percent power or 1.2816 for 90 percent power (standard
normal quantiles, computed). The rule of thumb is n = 16 x sigma^2 /
delta^2 per variant for 95 percent confidence and 80 percent power,
equal variants; replace 16 by 21 for 90 percent power [S98]. The
pack's formula sums the two unpooled variances; the sample-size paper
writes the same design with the variance of the pooled rate [S97], and
the two give nearly the same n unless the rates are far apart.

### Worked example 1: landing page (Sahaab Skin Clinic)

Baseline booking rate 4.0 percent; the change would be worth it if it
lifted the rate by 20 percent relative, to 4.8 percent. delta = 0.008.
1. (1.96 + 0.8416)^2 = 7.849.
2. p1(1-p1) = 0.04 x 0.96 = 0.0384; p2(1-p2) = 0.048 x 0.952 = 0.0457;
   sum 0.0841.
3. delta^2 = 0.000064.
4. n = 7.849 x 0.0841 / 0.000064 = 10,314 per group; 20,628 in total.
5. The rule of thumb: 16 x 0.0384 / 0.000064 = 9,600 per group: within
   7 percent, so the shortcut is fine for planning.
6. At 3,000 landing page visitors a month this test takes seven months.
   Not feasible. Options: test a bigger change (4.0 to 6.0 percent,
   a 50 percent lift: n = 7.849 x (0.0384 + 0.0564) / 0.0004 = 1,860 per
   group, 3,720 in total, about five weeks); do not test, and ship the
   change on evidence from larger studies; or judge by a before-and-after
   with caveats. State the choice and the reason.

### House figure for sample size

The house figure is this formula at two-sided 5 percent significance,
80 percent power and unpooled variances. Worked case: 10.2 to 13.2
percent (a 3-point lift): n = 7.849 x (0.102 x 0.898 + 0.132 x 0.868) /
0.03^2 = 1,798 per variation. Quote 1,798; do not also quote a
calculator's number. A calculator can differ because it is set to
one-sided (about 1,416 here), to 90 percent power (about 2,407), uses
pooled variance (about 1,802) or adds a continuity correction (about
1,864), or reads the lift as relative rather than absolute. Rerun it at
the house settings before comparing; if it still differs, say which
setting differs and keep 1,798.

Other values: baseline 10 percent with a 20 percent lift needs about
3,838 per group; baseline 2 percent with a 20 percent lift needs about
21,106 per group (both computed with the formula). Lower baselines need
far more visitors.

For 90 percent power in example 1: 7.849 becomes (1.96 + 1.2816)^2 =
10.51, so n = 10.51 x 0.0841 / 0.000064 = 13,808 per group.

Unequal splits: a 90/10 split takes far longer than 50/50 for the same
power; a 99/1 split about 25 times longer [S98]. Use 50/50 unless risk
demands otherwise.

## Judging a result

### Worked example 2: two ad variants

Variant A: 4,000 clicks, 120 leads (3.0 percent). Variant B: 4,000
clicks, 144 leads (3.6 percent).
1. Difference = 0.6 points.
2. Standard error (unpooled) = sqrt(0.03 x 0.97/4,000 + 0.036 x 0.964 /
   4,000) = 0.399 points.
3. 95 percent interval = 0.6 +/- 1.96 x 0.399 = -0.18 to +1.38 points.
4. z (pooled) = 1.50; two-sided p = 0.13.
5. Reading: not significant. The interval spans zero and includes a
   1.4 point gain and a small loss. Say "no clear winner yet; the data
   fit anything from a small loss to a large gain", not "B is better"
   and not "no difference". Catching a 0.8 point difference from a 3.0
   percent base needs about 8,050 per group (use the formula).

The interval is the usual unpooled normal approximation for a
difference in two proportions [judgment: standard textbook form]. The
significance test uses the pooled z statistic, which NIST gives for
comparing two proportions [S127]. For small counts (under 10 events in a group)
use exact methods or avoid inference.

### Zero events: rule of three

If 0 of n trials show an event, an approximate 95 percent upper limit
for its rate is 3/n [S110]. Example: 0 leads from 1,500 clicks on a
channel: the true rate could still be up to 0.2 percent (3/1,500). Do not
say "this channel does not convert"; say "no leads yet; with this many
clicks the rate is below about 0.2 percent".

### Counts are noisy

A weekly count of leads is roughly Poisson: one standard deviation is
about its square root [judgment]. Twelve leads a week has a standard
deviation of about 3.5, or 29 percent; a drop from 12 to 9 is within
noise. For 55 consultations a month, one standard deviation is 7.4,
or 13 percent. Do not react to changes smaller than two standard
deviations without another signal.

## Peeking and stopping rules

Fixed-horizon p-values assume you look once, at the planned sample
size. Looking repeatedly and stopping at the first p below 0.05 raises
the false-positive rate well above 5 percent; if the sample can grow
without limit it approaches 100 percent [S103].

Author's simulation (identical variants, 5 percent baseline, 2,000
visitors per group in total, two-sided 5 percent z test, 4,000 runs):
one look gave a 4.9 percent false-positive rate, five equally spaced
looks about 14 percent and ten looks about 19 percent [judgment:
simulation; rerun to verify].

Rules:
1. Fix the sample size and stop date in the test plan before launch.
2. Look at health metrics (allocation, errors, spend) during the test;
   do not act on the result metric.
3. If you must decide early (a variant is hurting revenue), use a method
   built for it: sequential tests with always-valid p-values [S103], or
   predefine a stricter stop boundary. Record that you did.
4. Run in whole weeks and for at least 14 days (longer if the conversion cycle
   is); behaviour differs by day of week, and novelty and primacy effects can
   need several weeks [S98][S108].

## Multiple comparisons

Checking many metrics, variants, segments or creative pairs gives many
chances for a false positive. With 20 independent tests at 5 percent the
chance of at least one false positive is 1 - 0.95^20 = 64 percent.
- **Bonferroni**: test each of m comparisons at alpha / m; controls the
  chance of any false positive; conservative; NIST gives it for a
  pre-selected group of comparisons and for unequal sample sizes
  [S18001][S18004].
- **Holm**: sort p-values, compare the k-th smallest with alpha / (m + 1
  - k), stop at the first failure; never less powerful than Bonferroni
  [S104].
- **Benjamini-Hochberg**: controls the false discovery rate (the expected
  share of rejections that are false); find the largest k with p(k) <=
  (k/m) x alpha and reject the k smallest [S105][S18004]. Its proof
  assumes independent tests: FDR is at most alpha x (true nulls / m)
  [S18004]; metrics that move together need care. The procedure comes
from Benjamini and Hochberg (1995), who proposed controlling the
expected proportion of false rejections [S126]; Holm's step-down
procedure dates from 1979 and its original paper was not opened
[unverified], so the description above rests on the reference entry
[S104].

### Worked example 3: five metrics

Sorted p-values 0.003, 0.012, 0.021, 0.20, 0.40; alpha 0.05; m = 5.
- Bonferroni threshold 0.01: reject 1 (0.003).
- Holm thresholds 0.01, 0.0125, 0.0167: 0.003 passes, 0.012 passes, 0.021
  fails: reject 2.
- Benjamini-Hochberg thresholds 0.01, 0.02, 0.03, 0.04, 0.05: 0.003,
  0.012 and 0.021 pass; 0.20 fails: reject 3.
Choose before the test: one primary metric (no correction), guardrail
metrics, and any exploratory segments labelled exploratory. Segment
analysis after a flat result is a search for noise.

## Sample-ratio mismatch (SRM)

If a test is meant to split 50/50 and the observed split differs by more
than chance allows, the data are broken, and the result cannot be
trusted. Check with a chi-square goodness-of-fit test [S106][S107].
Microsoft Research fails an experiment at p below 0.0005, which it
calls conservative, and runs the check before any result is shown
[S18002]; its authors state that a mismatch in most cases completely
invalidates the results (50.2/49.8 at 1.6 million users is under 1
in 500,000 by chance) [S18003]; other tools use 0.001 or 0.01 [unverified:
search results only].

**The rule (default, one sentence): do not read a test result when the
sample-ratio p-value is below 0.001; between 0.001 and 0.01, flag it,
find the cause and recheck before any decision, reading the result only
as provisional; at 0.01 or above, carry on.** [judgment]

### Worked example 4

Planned 50/50; observed 50,000 control and 48,800 variant (98,800).
- Expected 49,400 each.
- Chi-square = (50,000 - 49,400)^2 / 49,400 + (48,800 - 49,400)^2 /
  49,400 = 7.29 + 7.29 = 14.57 with 1 degree of freedom.
- p = 0.00013, below 0.001: stop. (A p of about 0.003 would be
  flagged and rechecked, not stopped.)
Do not read the result. Look for causes: bucketing or identifier faults,
a redirect in one arm that drops visitors, tag firing differing by arm,
log joins, filters applied to one arm, uneven ramp-up [S106]. Fix,
restart.

## Other traps

- **Twyman's law**: a result that looks too good is usually wrong [S109];
  check tracking before celebrating.
- **Regression to the mean**: an extreme week is followed by a more
  ordinary one [S112]; do not credit the change you made after a bad week.
- **Simpson's paradox**: a trend in each group can reverse when the groups
  are pooled [S111]; compare like with like (mobile with mobile) and
  watch traffic-mix shifts.
- **Novelty effect**: a new design may draw curiosity clicks that fade
  [S98]; check whether the lift persists for returning users.
- **Different units**: users vs sessions vs clicks as the base changes
  the variance; analyse at the unit you randomised.
- **Optional stopping on the budget**: stopping an ad test the day one
  creative spends more is peeking.
- **Platform auto-optimisation**: ad platforms shift delivery to the
  apparent winner, which breaks equal exposure; for a clean creative
  test use the platform's split-test tool or separate budgets
  [judgment].

## Choosing

- One primary metric, a few guardrails: no correction on the primary;
  Bonferroni on the guardrails if each could stop a launch.
- Many metrics or segments, results used to shortlist ideas: Benjamini-
  Hochberg. Many comparisons where one false claim is costly (a legal
  or price claim): Holm or Bonferroni.
- Small sample, big planned effect: exact methods and the rule of
  three, not the z test. Large traffic and a fixed horizon: z test.
- A team that will look daily: set a sequential design in the plan,
  or look only at health metrics. A fixed-horizon p-value read daily
  does not suit this brief.
- Tools with a "chance to win" readout: read as direction; keep the
  written sample size and stop date.

## Decision template for a test

1. Hypothesis and metric; MDE; baseline.
2. n per group, duration (whole weeks), stop date.
3. Guardrails and the SRM check.
4. Result: lift, interval, p-value, decision rule outcome.
5. Decision: ship, not shown (run longer or bigger), or stop; owner.
6. Limits recorded with the result: sample, dates, segments read,
   faults met (tag, cache, bot filter). No variant may have lowered
   accessibility, hidden a consent choice or used a dark pattern;
   if one did, the result is void. [judgment]
