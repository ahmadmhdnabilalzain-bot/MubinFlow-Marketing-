# Test statistics: decision rules and worked cases

Verified: 2026-12-06 (tool and threshold facts).

Definitions of rate, significance, power and confidence interval live
in the [measurement pack](../../measurement/SKILL.md). This file holds
the rules an agent applies to decide whether to test, how long, and
what the result means.

## When to use it, and when not

Use it before every A/B test and when reading any result. Do not use
it to justify a change that is cheap, reversible and fixes a clear
defect (a broken button, a missing field label): ship that without a
test and monitor.

## Step 1: size the test before proposing it

Inputs: baseline conversion rate of the primary metric on the exact
traffic to be tested, the smallest relative change worth detecting
(minimum detectable effect, MDE), significance 5% two-sided, power 80%
[judgment: the usual defaults].

Per-variant sample size for a two-sided test:

```
n = (1.96 * sqrt(2 * pm * (1 - pm))
     + 0.84 * sqrt(p1*(1-p1) + p2*(1-p2)))^2 / (p2 - p1)^2
```

where p1 is the baseline, p2 = p1 * (1 + MDE) and pm is their mean.
Evan Miller's calculator takes the same four inputs (baseline, MDE,
power, significance) [S20]. A quick check from him is
n = 16 * p * (1 - p) / delta^2,
with delta the absolute change [S19]. It runs a little low for large
lifts. The formula reproduces Optimizely's worked example of about
14,750 per variant for a 10% baseline and a 10% relative MDE [S40].

Per-variant visitors needed, computed with the formula above
(arithmetic, not a source):

- 3% baseline, +10% relative: 53,200.
- 3% baseline, +20% relative: 13,900.
- 3% baseline, +30% relative: 6,450.
- 3% baseline, +50% relative: 2,500.
- 10% baseline, +10%: 14,750. 10% baseline, +30%: 1,775.

Figures are per arm. A test with two variants and a control needs
three arms; multiply the visitors accordingly.

## Step 2: convert to weeks and decide

1. Weeks = (2 x n) / weekly eligible visitors for a two-arm test.
2. Round up to whole weeks and never below two full weekly cycles
   [judgment; Optimizely states a minimum of one business cycle of
   seven days [S24]; UAE trade runs a weekly rhythm plus Ramadan, so
   take two].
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
false positives. Miller's simulation: stopping at the first 5%
reading, or stopping after 150 observations, gave a 26.1% false
positive rate when there was no true effect [S19]. Choose one of:

- Fixed horizon: decide n and end date in the plan; read once.
- Sequential method built into the tool, with its limits understood:
  always-valid p-values allow continuous monitoring [S25]; they widen
  intervals, so power falls compared with a fixed test (see the
  tool's documentation).
- Never "run until significant".

Write the stopping rule in the `experiment-plan` before launch. A
test stopped early for harm (guardrail breach) is allowed and must be
logged as such.

## Step 4: sample-ratio mismatch (SRM)

Compare the observed visitor split with the planned split using a
chi-square test, not the eye. SRM means the gap is statistically
significant, and it invalidates the readout [S21].

- Thresholds in use: GrowthBook warns below 0.001 [S22]; Statsig
  uses a chi-squared test [S23]; Microsoft's team recommends a
  chi-square test and a conservative cut-off [S21] (its exact figure
  could not be read on 2026-12-06, so it is not quoted).
  Our rule [judgment]: investigate at p below 0.001 and do not read
  the result until the cause is found.
- About 6% of Microsoft tests had an SRM [S21], so expect it.
- Common causes: assignment and tracking in different places, a
  redirect that loses some visitors, bots, a variant that crashes on
  some browsers, targeting changed mid-test.
- Worked case: 50/50 split, 10,000 visitors, observed 5,150 and 4,850.
  Chi-square = (150^2 / 5,000) x 2 = 9.0, p about 0.003. Above the
  0.001 line, but flag it and check causes; at 20,000 visitors the
  same 51.5/48.5 split gives chi-square 18.0, p about 0.00002, and is
  a fail.

## Step 5: reading the result

1. Run the SRM check first.
2. Report the lift with its interval, not only "significant"
   (method below).
3. Declare a winner only on the primary metric; guardrails must not
   breach their thresholds.
4. Treat a very large lift with suspicion (Twyman's law: results
   that look too good are usually errors) [judgment]. Re-check
   tracking, SRM and novelty before announcing it.
5. Most ideas do not win. Bing reported fewer than a third of
   experiments moved the metric they targeted [S27]; a secondary
   summary of Microsoft work puts success at roughly 10 to 20% for
   Bing [S28]. Plan the backlog on the expectation that about two in
   three tests give no gain.
6. Subgroup wins are leads for a new test, not results.
7. Several variants: each extra variant compared with the control
   raises the chance of a false winner. With three variants at 5%
   the chance that at least one looks significant by luck is about
   14% (1 - 0.95^3). Divide alpha by the number of comparisons
   (Bonferroni) or name one primary comparison in advance, and size
   the test for the adjusted alpha [judgment].
8. Novelty: a new element can win for the first days because it is
   new, then fade. Run at least two full weeks, compare week 1 with
   week 2 lift, and monitor two weeks after launch
   ([roll-out](../playbooks/rollout-and-learning.md)) [judgment].

## Interval for the difference

For conversion rates a and b with sample sizes n1 and n2, the 95%
interval for the absolute difference is (b - a) plus or minus
1.96 x sqrt(a(1-a)/n1 + b(1-b)/n2). The full treatment is in the
[measurement pack](../../measurement/SKILL.md).

Worked case (Rimal plan, a simulated result): control 275 purchases
of 11,450 sessions (2.40%), variant 344 of 11,450 (3.00%). Difference
0.60 points. Standard error = sqrt(0.0240 x 0.9760/11,450 +
0.0300 x 0.9700/11,450) = 0.00214. Interval: 0.60 plus or minus 0.42,
so 0.18 to 1.02 points, or +8% to +43% relative. It excludes zero
(p about 0.005), but the plausible range is wide: plan the roll-out on
the low end, not the 25% point estimate [judgment].

## Worked case: inconclusive

Test of a shorter form. Baseline 3.0%, 9,000 visitors per arm, and
3.0% against 3.3% leads. The plan needed 53,200
per arm for +10%. Observed difference is not distinguishable from
noise; with 9,000 per arm the test could only detect about +25%.
Decision: not a win and not a loss. Ship only if the form is cheaper
to run and lead quality is unchanged; log "inconclusive at power for
+25% only".

## Failure modes

- Testing on traffic whose baseline you guessed: use the last 8 weeks
  of the same source and device mix.
- Testing several changes at once and claiming which one worked.
- Mixing campaign changes into the test window: pause changes or
  record them.
- Reading a segment (mobile Arabic) with 200 visitors as a result.
