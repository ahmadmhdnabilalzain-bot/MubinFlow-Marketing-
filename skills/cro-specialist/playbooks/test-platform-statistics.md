# Playbook: test platforms and the statistics they use

Verified: 2026-12-13

## Trigger

Setting up, running or reading an A/B test on any platform. Read
[CRO tool build](cro-tool-build.md) first. Low-traffic cases:
[low-traffic pages](low-traffic-pages.md). Plan shape:
[experiment plan](experiment-plan.md).

## Inputs

Baseline rate, traffic per week, the primary metric, the smallest
change worth acting on, run length, and who may stop the test.

## 1. Choose the engine

- Decision rule: Bayesian engines report chance to win and a
  distribution; frequentist engines report p-values and intervals
  [S4206]. GrowthBook defaults to Bayesian with an uninformative
  prior [S4206]; both exist [S4206].
- Default: frequentist with sequential testing when the client wants
  a stop-when-significant rule; Bayesian when a decision under
  uncertainty (ship if chance to win is high and risk is low) fits.
- Trap: reading chance to win as proof; with an uninformative prior
  and few visits it moves a lot.

## 2. Peeking and sequential testing

- Peeking: checking a fixed-horizon test early and stopping at the
  first significant look raises false positives [S4207].
- Sequential testing lets you look as often as you like while keeping
  false positives under alpha; it has a tuning parameter and costs
  power compared with one look at the end [S4207].
- Decision rule: fixed horizon, no early stop, or sequential on. Say
  which in the plan before launch.
- Trap: a "run for two weeks" plan that stops on day 5 because the
  graph is green.

## 3. Variance reduction

- CUPED uses pre-experiment data to cut variance; reported gains are
  about 40 percent on some Netflix metrics and about 20 percent
  extra traffic equivalent for one Microsoft team [S4208].
- Decision rule: use it where the same visitors have history (logged-in
  users, repeat customers). Most UAE small sites have no such history.
- Default: off for anonymous traffic.
- Trap: enabling it for a site with 95 percent new visitors.

## 4. Sample size and run length

- Decision rule: compute the visits per arm from baseline, the
  smallest effect worth acting on, alpha 5 percent and power 80
  percent [judgment]. Round up to whole weeks so each weekday is seen
  equally. UAE: avoid Ramadan, Eid and White Friday weeks as the only
  weeks in the test, or run across a full cycle and say so.
- Depart when: the sample size needs more than 8 weeks; use a bigger
  change, a bolder test, or a before and after read marked as such.
- Trap: a 2 percent lift target on 600 visits a month.

## 5. Sample ratio and checks

- Check the split before reading results: if arms differ from the
  planned ratio by chi-square: below p 0.001 do not read; 0.001 to
  0.01 is provisional until the cause is named ([sample-ratio
  diagnosis](../library/j8/sample-ratio-diagnosis.md)).
- Default: A/A for two weeks on a new platform or a new site.
- Trap: a redirect test that loses mobile visitors from one arm.

## 6. Metrics and guardrails

- One primary metric tied to money or a booked action; two or three
  guardrails (bounce, speed, refund or no-show rate).
- Count leads that are real: chat starts answered, calls longer than
  a minute ([conversion counting](../frameworks/conversion-counting.md)).
- Trap: optimising form submits while the sales team rejects half.

## 7. Platform notes

- Server-side or edge tests avoid flicker; client-side tests need an
  anti-flicker plan and a speed check [judgment].
- SEO: a split test must not hide content from Google; see
  [SEO split tests](../frameworks/seo-split-tests.md).
- Platform feature lists change; confirm the current page before
  quoting one [unverified].

## GrowthBook settings, re-read 2026-12-14 [S4206]

- Default engine is Bayesian with an improper, uninformative prior, so
  prior knowledge does not shape results unless you switch it on.
  "Proper prior" is an organisation setting: a normal distribution, mean
  0 and standard deviation 0.3, meaning about 68 per cent of effects lie
  within plus or minus 30 per cent and 95 per cent within 60 per cent
  [S4206]. A prior that wide is weak; with a handful of visits chance to
  win still swings.
- The frequentist engine runs two-sample t-tests on relative change, with
  CUPED and sequential testing as options [S4206]. CUPED exists for both
  engines [S4206].
- Built-in checks: sample ratio mismatch (for example 48 against 52 when
  50/50 was planned) and multiple exposures (a person saw both arms)
  [S4206]. Treat either alert as a stop, not a note.
- Multiple-testing corrections exist for the frequentist engine only
  [S4206]. Many metrics on a Bayesian result raise false positives; name
  one primary metric first.

## 8. Release, decision and holdout checks (GrowthBook)

Numbered checks to run in order; files hold the settings [S33000][S33005].

1. Learning or releasing? To learn an effect: an experiment. To ship a
   fix safely: a [safe rollout](
   ../library/f5/growthbook-rollouts-and-ramps.md); an inconclusive end means
   ship.
2. Write the decision criteria and target MDE before launch
   ([decision framework](
   ../library/f5/growthbook-decisions-bandits-holdouts.md)): "Clear Signals" for
   a redesign, "Do No Harm" for a fix. One or two goal metrics.
3. Set the minimum runtime to 7 days or more; the default is 3.
4. Split check first. GrowthBook warns only below p 0.001; this
   pack acts from 0.01 (section 5 above). Paused ramps are resumed by
   hand.
5. More than two arms and one metric that pays off soon: a bandit
   may fit; two arms: never. Bandit effects are biased: report a
   choice, not an uplift.
6. A change set for the year: a holdout of 5%, an analysis period of
   2 to 4 weeks, no metric with a conversion window.
7. A ratio metric as decision metric: [delta
   method](../frameworks/ratio-metrics-delta-method.md).

Worked case: a Dubai florist ships a new delivery-date picker. A fix,
not a question: safe rollout with payment success and page errors as
guardrails, "Do No Harm". Day 3 the 25% step shows a 53.4/46.6 split
over 5,100 users (p about 0.000001): the ramp holds, the cause is a
picker script blocking the first-party tag in one arm. Fix; new ramp;
no lift is quoted at release.

## Choosing

- Client wants a fixed end date and a yes or no: frequentist, fixed
  horizon, no looks. Does not fit: a client who will check daily.
- Client will look daily or stop early: sequential frequentist, accept
  the power loss, or Bayesian with a written ship rule (chance to win and
  expected loss).
- Mostly new visitors (the usual small UAE site): no CUPED; spend the
  effort on one bold change.
- Logged-in or repeat base (membership, shop with returning buyers):
  CUPED on, with the pre-period stated.
- Under about 100 conversions a month on the page, or a sample over 8
  weeks: no test; use [low-traffic pages](low-traffic-pages.md).

## More traps

- Reading chance to win above 95 per cent after two days as final.
- Turning on proper priors after seeing the data.
- Reporting uplift with no interval.
- Running two tests on overlapping pages and reading each alone.

## Quality gate

`check-cro-tooling.mjs` blocks a test with no sample size, a stop on
first look without sequential testing, or a run under one full week.

## Hand-off

Plan with horizon, engine, sample, guardrails; later the readout with
the split check and the decision rule applied.
