# GrowthBook: decision framework, bandits and holdouts

Verified: 2026-12-14 against GrowthBook's Experiment Decision
Framework [S33005], bandit overview, set-up and results pages
[S33002][S33003][S33004], holdouts page [S33006] and experiment
results page [S33008]. Not run: no workspace or warehouse was
available; figures are the vendor's documented defaults.

Use it to set a decision rule before launch, to choose between a
bandit and a standard test, and to measure the combined effect of a
year of changes. Set-up of a plain experiment: [GrowthBook
set-up](growthbook-setup.md). Statistics engine: [test
platforms](../../playbooks/test-platform-statistics.md).

## Workspace defaults: exact values

Read on the vendor pages 2026-12-14 [S37400] [S37401] [S37402].

| Setting | Default | Where it is set |
|---|---|---|
| Minimum experiment runtime | 3 days | Settings, General, Experiment Settings |
| Target MDE | 10% | same page |
| SRM warning threshold | p below 0.001 | Organisation Settings |
| SRM test | chi-squared, observed against planned split | fixed |
| Bandit first update | 100 users per variation at least | bandit set-up |
| Bandit conversions advised | 40 per variation (400 units at 10%) | same |
| Bandit update cadence | 15 minutes minimum; daily advised | same |
| Bandit weight floor | 1% of traffic per variation | fixed |
| SDK cache maxAge | 4 hours; 5 times faster than cadence | SDK |
| HTML script tag staleness | 4 hours at most | fixed |

- Daily cadence: SDK max-age 4 to 5 hours. Hourly cadence: about 10
  minutes. A cache slower than that gives slow learning and an SRM
  warning on the bandit [S37401].
- Minimum runtime: raise it to 7 days for a UAE shop (weekday and
  weekend sales differ) [judgment]; it only hides days remaining and
  decisions, it never stops the data.
- An SRM warning at 0.001 is the vendor's line. This pack reads a
  result as provisional from p 0.01 and void below 0.001
  ([readout checklist](../../checklists/test-readout-review.md)).

## Decision framework: write the rule first

- Two decision criteria ship with GrowthBook: "Clear Signals" (all
  goal metrics succeed and no guardrail fails) and "Do No Harm" (ship
  unless a metric is significantly harmed) [S33005].
- Target MDE default 10%: the smallest effect you want to detect
  reliably. The result is "ready for a decision" when the confidence
  interval is narrow enough for that MDE, whatever the lift estimate
  is. Too small an MDE for your traffic gives "many days left"
  [S33005].
- Minimum experiment runtime default 3 days: no decision shows before
  it. Use 7 or 14 for a UAE shop, whose sales run in weekly cycles
  [S33005] [judgment on the 7 and 14].
- A ship or roll-back call shows when the criteria are met and one of
  three holds: sequential testing is on (frequentist), the target MDE
  is reached, or the result passes a strict threshold (p below 0.001,
  or Bayesian chance to win above 99.9%) [S33005].
- Keep one or two goal metrics. Three or more, or two that compete,
  lengthen the run and make a clear call rarer; more variations split
  traffic and lower power [S33005].
- Statuses: Unhealthy (SRM, multiple exposures, or low power), No
  data, X days left, Ship now, Roll back now, Ready for review
  [S33005].

## Sample ratio mismatch in GrowthBook

- It runs a chi-squared test on the observed against the planned
  split and shows a warning only below p 0.001 (an organisation
  setting) [S33008].
- Most common cause: assignment and the tracking event happen in
  different places (server assignment, front-end exposure). Fire the
  main exposure from the backend. A callback that fires on fewer
  conditions in one arm, an activation metric that differs by arm, a
  hash attribute that does not match the data source's identifier, or
  a targeting change mid-run without a new re-randomised phase are the
  others [S33007].
- Only repair: a new phase that re-randomises traffic; some bias may
  be preferable to throwing data away, by size of the fault [S33007].
- Never fix a mismatch by deleting visitors from the larger arm
  ([diagnosis](../j8/sample-ratio-diagnosis.md)).

## Bandits: when and how

Choose a bandit only when all hold [S33002]:

- one decision metric, measurable soon after exposure;
- five or more arms, and learning about behaviour matters less than
  cost. With two arms a standard 50/50 test is more precise;
- traffic that can feed many arms.

| Setting | Documented value |
|---|---|
| Method | Thompson sampling, Bayesian engine only [S33002] |
| Floor per arm | 1% of traffic [S33002][S33004] |
| Users before first update | 100 per variation [S33003] |
| Conversions before first update | 40 per variation advised [S33003] |
| Update cadence floor | 15 minutes; daily advised [S33003] |
| Winner mark | 95% chance of being best [S33004] |
| SDK cache | max-age at most one fifth of cadence [S33003] |

- 10% conversion gives 400 users per variation before the first
  update (40 conversions / 0.10) [S33003].
- A quantile metric cannot be the decision metric; funnel metrics
  cannot be used on a bandit at all [S33003].
- Sticky bucketing on, with the sticky store held where the identity
  is held (cookie ids, cookie store). Off, only first exposure counts
  and users may see another arm after a weight update [S33003].
- A decision metric with a long window slows learning; set the update
  cadence to fit the window. Urgency-style changes that only speed up
  purchase look like winners early [S33002].
- Bandit effect sizes are biased; the explore tab shows them with that
  warning. Use a bandit to choose, not to report an uplift [S33004].
- Check: a UAE shop with 6,000 visits a week and two arms: not a
  bandit. Five promotional headlines and 40,000 visits a week: a bandit
  is allowed; a 7-day exploration window gives about 8,000 users per
  arm, well above the floors.

## Holdouts: measure the year, not the test

- A holdout withholds new features, experiments and bandits from a
  share of units to measure cumulative effect over time [S33006].
- Default size 5%, and the same 5% of the rest is used as the
  comparison group (5% held out, 5% measured, 90% unmeasured)
  [S33006].
- Metrics with conversion windows cannot be added to a holdout,
  because exposures happen weeks apart [S33006].
- Active period (often a quarter): keep adding experiments. Then an
  analysis period of 2 to 4 weeks with no new additions, so delayed
  effects settle; GrowthBook applies a lookback window from the
  analysis start [S33006].
- One holdout per project; more than one is not recommended [S33006].
- Rule for a small UAE client: a 5% holdout of 3,000 monthly
  visitors is 150 people, too few to read. Offer a holdout only
  where weekly traffic makes the held-out group large enough to
  detect the target effect; otherwise use before-and-after notes
  labelled as such ([low-traffic pages](../../playbooks/low-traffic-pages.md)).
