# Test statistics: the working rules of a CRO

Verified: 2026-12-06 (tool and threshold facts).

The home of sample size, significance, intervals, peeking, multiple
comparisons and sample-ratio checks is the
[measurement pack](../../measurement/SKILL.md) (its test statistics
file). Use its formulas and thresholds; this file keeps only the rules
a CRO applies day to day and the worked cases of this role. Where the
two ever differ, the measurement pack wins.

Small or noisy results, stopping early and worded verdicts: [measurement,
small-sample decisions](../../measurement/small-sample-decisions.md); ranges:
[intervals](../../measurement/intervals.md).

## When to use it, and when not

Use it before every A/B test and when reading any result. Do not use it
to justify a change that is cheap, reversible and fixes a clear defect
(a broken button, a missing field label): ship that without a test and
read the figures before and after.

## Step 1: size the test before proposing it

Inputs: the baseline rate of the primary metric on the exact traffic
to be tested, and the smallest relative change worth detecting (the
MDE). Defaults: 5% significance, two-sided; 80% power.

Per group, with the measurement pack's formula:
n = (1.96 + 0.8416)^2 x [p1(1-p1) + p2(1-p2)] / (p1 - p2)^2, where p2 =
p1 x (1 + MDE). Evan Miller's calculator takes the same four inputs
[S20]; his shortcut is n = 16 x p(1-p)/delta^2 [S19]. The formula
reproduces Optimizely's worked example of about 14,750 per variant for
a 10% baseline and a 10% relative MDE [S40].

Per-variant visitors, computed with that formula (arithmetic, not a
source):

- 3% baseline, +10% relative: 53,208. +20%: 13,911. +30%: 6,452.
  +50%: 2,514.
- 10% baseline, +10%: 14,748. +30%: 1,771.
- 2.4% baseline, +25%: 11,452. +15%: 30,440.

Figures are per group. A test with two variants and a control needs
three groups; multiply the visitors accordingly.

## Step 2: convert to weeks and decide

1. Weeks = (2 x n) / weekly eligible visitors for a two-group test.
2. Round up to whole weeks and never below two full weekly cycles
   [judgment: the measurement pack allows one to two weeks and
   Optimizely states a minimum of one business cycle of seven days
   [S24]; UAE trade has a weekly rhythm plus Ramadan, so take two].
3. Decision rule [judgment]:
   - up to 4 weeks: run it.
   - 5 to 8 weeks: run only if the change is a large, high-value
     redesign and no campaign or season change is planned.
   - over 8 weeks: do not run; use the
     [low-traffic playbook](../playbooks/low-traffic-pages.md).
4. If the MDE you can afford is above any effect you honestly expect,
   the test is not worth running. State this in the plan.

## Step 3: peeking and stopping rules

Checking daily and stopping at the first significant reading raises
false positives. Miller's simulation: testing after every observation
(stopping at the first 5% reading, or after 150 observations) gave a
26.1% false positive rate when there was no true effect [S19]; the
measurement pack's own simulation gives about 14% for five looks. Rules:

- Fixed horizon: decide n and the end date in the plan; read once.
- Sequential method built into the tool, with its limits understood:
  always-valid p-values allow continuous monitoring [S25]; they widen
  intervals, so power falls compared with a fixed test.
- Never "run until significant".

Write the stopping rule in the `experiment-plan` before launch. A test
stopped early for harm (guardrail breach) is allowed and is logged as
such.

## Step 3b: a re-run after an inconclusive test

Not the same as pooling repeats planned in advance. When the first
result was close and someone asks to run it again, or to pool the two
runs, or to extend it a few days:

1. The choice to re-run was made after seeing data, so the first test
   can no longer be read as a fixed-horizon test.
2. The re-run is a new test: same metric, rule and population, its own
   sample size for the effect you care about, its own stop date, all
   written before launch.
3. Report each test's interval first. Show the pooled interval of the
   two only if the effects are compatible (a simple heterogeneity
   check: the gap between the two differences against the square root
   of the sum of their squared standard errors) and the design did not
   drift (same traffic sources, page, tracking, season).
4. When the first result is what triggered the re-run, decide on the
   re-run alone; show the pooled figure as context only.
5. Never average p-values. Never extend the first test "a few more
   days".

Why: continuing because a result was close is a choice that depends
on the data, which inflates the false-positive rate, and pooling the
selected data carries that bias in [judgment; the peeking effect itself
is in S19, a secondary source]. Link:
[reading test data](../../measurement/reading-test-data.md).

Worked case (form completion, simulated): control 880 of 4,000
(22.0%), variant 944 of 4,000 (23.6%); difference 1.6 points, interval
-0.2 to +3.4, p about 0.09. Inconclusive. The client asks to run it
again and report the pooled figure. Plan the re-run for +1.5 points
on 22%: about 12,300 per arm, four weeks, stop date written. Result:
control 2,706 of 12,300, variant 2,788 of 12,300; difference 0.7
points, interval -0.4 to +1.7, p about 0.21. Heterogeneity: the gap
0.9 points against a standard error of 1.1 points, compatible. Pooled
(16,300 per arm): 22.0% against 22.9%, interval 0.0 to +1.8, p about
0.05. Decision: on the re-run alone, no proven lift; the pooled figure
is context and is not claimed as a win.

## Step 4: sample-ratio mismatch (SRM)

Compare the observed split with the planned split using a chi-square
test, not the eye; an SRM means the readout is invalid [S21]. The
measurement pack's rule: do not read a result when the sample-ratio
p-value is below 0.001; between 0.001 and 0.01, flag it, find the
cause and recheck, reading the result only as provisional; at 0.01 or
above, carry on. GrowthBook warns below 0.001 [S22]; Statsig also
uses a chi-squared test [S23]. About 6% of Microsoft's tests had an
SRM [S21], so expect it.

- Common causes: assignment and tracking in different places, a
  redirect that loses some visitors, bots, a variant that crashes on
  some browsers, targeting changed mid-test.
- Worked case: 50/50 split, 10,000 visitors, observed 5,150 and 4,850.
  Chi-square = (150^2 / 5,000) x 2 = 9.0, p about 0.003: between
  0.001 and 0.01, so flag it, find the cause, recheck and read the
  result only as provisional; at 20,000 visitors the same 51.5/48.5
  split gives chi-square 18.0, p about 0.00002: do not read the result
  until the cause is found.

## Step 5: reading the result

1. Run the SRM check first.
2. Report the lift with its interval, not only "significant"
   (method below).
3. Declare a winner only on the primary metric; guardrails must not
   breach their thresholds.
4. Treat a very large lift with suspicion (Twyman's law) [judgment];
   re-check tracking, SRM and novelty before announcing it.
5. Most ideas do not win. Bing reported fewer than a third of
   experiments moved the metric they targeted [S27]; a secondary
   summary puts success at roughly 10 to 20% for Bing [S28]. Plan the
   backlog on about one win in three.
6. Subgroup wins are leads for a new test, not results.
7. Several variants: each extra comparison with the control raises the
   chance of a false winner (three at 5%: 1 - 0.95^3, about 14%).
   Apply a correction from the measurement pack (Bonferroni divides
   alpha by the number of comparisons) or name one primary comparison
   in advance, and size the test for the adjusted alpha.
8. Novelty: a new element can win for the first days because it is
   new, then fade. Compare week 1 with week 2 and read two weeks of
   figures after launch
   ([roll-out](../playbooks/rollout-and-learning.md)).

## Bundled changes and many arms

A redesign that ships as one thing is tested as one thing: the bundle
against the control, two arms. Testing each piece, or every
combination, answers a question nobody will act on and costs traffic.

Worked case (a checkout redesign of five changes, baseline 46% of
checkout starts paid, 67,000 starts a week, +3% relative worth
detecting): per arm 20,514 starts; two arms 41,028, under one week of
all starts. Twelve arms at the same effect need 12 x 20,514 = 246,168
starts, 3.7 weeks of all traffic, before any correction; with a
Bonferroni correction for 11 comparisons (alpha 0.05/11) each arm
needs about 35,400 and the programme 425,000, 6.3 weeks. Full
factorial cells (five on/off changes make 32) are worse still.
Interaction questions belong after the bundle has won.

The floor of two whole weekly cycles then sets the length, not the
sample: 14 days at 67,000 starts a week and a 50/50 split give about
67,000 per arm, enough to see a relative change of about 1.7%.

## Variance reduction: CUPED

CUPED adjusts each unit's result with its own pre-experiment value
of the same metric [S119]: Y' = Y - theta x (X - mean of X), where X
is measured before assignment and theta = covariance(X, Y) /
variance(X), estimated on both arms pooled. The adjusted mean
difference is unbiased; the variance falls by the factor 1 - r^2,
where r is the correlation of X and Y.

| Correlation r | Variance left | Sample or MDE |
|---|---|---|
| 0.3 | 91% | 9% fewer units |
| 0.5 | 75% | 25% fewer; MDE x 0.87 |
| 0.7 | 51% | half the units; MDE x 0.71 |
| 0.8 | 36% | about a third; MDE x 0.60 |

The Bing paper reports about 50% variance reduction on real tests,
equal to doubling traffic [S119]; the same metric from the period
before gives the most reduction.

Rules:
- Use it where each unit has a history: zones, shops, providers,
  repeat customers, campaigns. For first-time visitors X is empty and
  r near zero: gain nothing, or analyse returning visitors as a lead.
- X must come from before assignment and cannot be affected by the
  arm. Fix the covariate and window in the plan; do not pick it after
  seeing results.
- Report both the raw and the adjusted difference; they should agree
  within the interval. Sample-ratio checks use raw counts.

Worked case: a zone-window metric with a 12% spread and a pre-period
correlation of 0.7: spread 8.6%; at 63 windows an arm the detectable
change goes from 6.0% to 4.3%
([marketplace tests](marketplace-and-interference-tests.md)).

## One decision metric, then guardrails

Pick one metric that decides, written before launch. Segments and
secondary metrics are leads. When arms differ in payment mix, refusal
or fees, the metric is contribution per start, not orders per start.

Contribution per start = kept orders per start x value per kept order,
where kept excludes cash-on-delivery refusals at the door and value
is after pay-later fees and discounts.

Worked case (per 1,000 checkout starts, 46% paid, 17% of orders cash
on delivery, 11% of those refused, average order AED 410): 460
orders; 78.2 cash orders; 8.6 refused; 451.4 kept; AED 185,074 of
kept order value, AED 185 a start before margin and fees. A variant
that lifts paid orders by 3% but moves buyers to cash on delivery can
lose on this metric.

Sizing for a metric with value: relative variance per start =
(cv^2 + 1 - p) / p, with p the paid share and cv the spread of order
value over its mean. With p 0.46 and cv 0.6: 1.96 against 1.17 for
orders alone, so about 34,100 starts an arm for +3% against 20,500.
Take cv from the last 8 weeks.

Guardrails are a short list, each with a harm threshold fixed in the
plan (defaults [judgment], set with the client):

| Guardrail | Harm threshold |
|---|---|
| Payment failure rate | up 0.5 point |
| Average order value | down 3% |
| Cash-refusal share | up 1 point |
| Slowest 25% of loads (p75 LCP) | above 2.5 s |
| Support contacts per 1,000 orders | up 10% |
| Arabic and RTL parity | Arabic arm worse than its control by 2% |
| Errors in the payment step | any new error type |

A guardrail is read for harm, not for a win. A breach stops the test
early at the 99% interval and is logged; a guardrail that is
inconclusive does not block a win. Arabic and the phone are leads
unless the plan sized them.

## Interval for the difference

For rates a and b with sample sizes n1 and n2, the 95% interval for the
absolute difference is (b - a) plus or minus 1.96 x sqrt(a(1-a)/n1 +
b(1-b)/n2); the measurement pack has the full treatment and the pooled
test.

Worked case (Rimal plan, a simulated result): control 275 purchases of
11,452 sessions (2.40%), variant 344 of 11,452 (3.00%). Difference 0.60
points. Standard error = sqrt(0.0240 x 0.9760/11,452 + 0.0300 x
0.9700/11,452) = 0.00214. Interval: 0.60 plus or minus 0.42, so 0.18 to
1.02 points, or +8% to +43% relative; the pooled test gives p about
0.005. The plausible range is wide: plan the roll-out on the low end,
not on the 25% point estimate [judgment].

## Worked case: inconclusive

Test of a shorter form. Baseline 3.0%, 9,000 visitors per arm, and 3.0%
against 3.3% leads. The plan needed 53,208 per arm for +10%. The
observed difference cannot be told from noise; with 9,000 per arm the
test could only detect about +25%. Decision: not a win and not a loss.
Ship only if the form is cheaper to run and lead quality is unchanged;
log "inconclusive at power for +25% only".

## Failure modes

- Testing on traffic whose baseline you guessed: use the last 8 weeks
  of the same source and device mix.
- Testing several changes at once and claiming which one worked.
- Mixing campaign changes into the test window: hold changes or record
  them.
- Reading a segment (mobile Arabic) with 200 visitors as a result.
