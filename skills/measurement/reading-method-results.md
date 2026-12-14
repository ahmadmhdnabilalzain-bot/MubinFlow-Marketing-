# Reading the result of each method, and what not to claim

Verified: 2026-12-14 (Meta and Google lift tools, Robyn and Meridian
read; the agency tool outputs below are our own and carry no vendor
setting).

Use after a tool has run. For each: what the output means, the first
check, and the sentence you may write. Numbers are in AED and carry
their interval. A range you cannot write is a result you cannot
report.

## Map

- Lines 22-50: reading a mix model.
- Lines 51-77: reading a lift test.
- Lines 78-97: reading attribution.
- Lines 98-122: reading an experiment.
- Lines 123-129: one report from four tools.
- Lines 130-155: vendor lift tools, read today.
- Lines 156-185: what to read first, and traps.

## Mix model (MX1)

`runMixModel` returns, per channel, the contribution, return on spend
(`roas`), share of revenue and adstock (`adstockAlpha`), each with a
90 per cent interval; the baseline; the marginal return per channel
(`marginalRoas`, how near saturation each is); and a re-allocation for
the next 30 days (`shift` or `hold`, with the chance of gain and the
expected gain with its interval).

- First check `trust.level`. Under 26 weeks of data, an unsettled
  sampler, divergent samples or a channel whose spend barely varies
  give `do_not_trust` with the reasons; under 8 weeks the run is
  refused. Stop; do not read the rest as advice.
- Second, check that spend moved. A channel with flat spend cannot be
  separated from the baseline; its interval will be wide. Wide means
  "unknown", not "average".
- Read the interval, not the point. If the return intervals of two
  channels overlap, you cannot say one beats the other.
- The re-allocation suggestion is a direction with a spread. The tool
  holds it (`hold`) when the chance of gain is under 80 per cent, and
  moves a channel at most half to double. Move at most a fifth of a channel's
  budget on it, and test the move
  [judgment].
- Say: "The model suggests search is nearer saturation than social;
  the evidence is moderate; we will test with a 20 percent shift."
- Do not say: "social returns 3.2 on every dirham" or "the model
  proves". A model fitted to history shows association under its own
  assumptions.

## Lift test (LT1)

`readout` returns the lift with an interval from a synthetic control
(the weighted controls), the incremental result and, with spend,
incremental ROAS, the share of placebo windows that missed as far as
the test did (`placeboP`), a `verdict` (`lift`, `no-clear-lift`,
`decline` or `too-noisy`) and caveats. `minimumDetectableLift` and
`powerCurve` give the power figure (smallest lift the design could see
for the budget and duration); `matchMarkets` picks the markets.

- Check the fit before the start first. If the control did not track
  the treated markets then (the placebo windows show it), the readout
  is not trustworthy, whatever its interval says. `too-noisy` means
  under two clean windows of history: do not act on it.
- Check the minimum detectable lift against what the business needs.
  If the design could only see a 30 percent lift and the result is
  inside it, the honest line is "not shown", never "no effect".
- Interval spans zero: report "no reliable lift at this size". Offer a
  longer run or more markets.
- Say: "Retargeting added 9 percent more orders in the test emirates
  (interval 2 to 16 percent); incremental cost per order AED 85."
- Do not say: the result holds for every emirate, every season or
  every budget. It covers these markets, this period and this spend.
- Spill-over is real across emirates (people cross borders daily); the
  readout is a lower bound on the true effect when control saw ads
  [judgment].

## Attribution (AT1)

`attribute` returns credit by channel under `markov` (removal effect)
and `shapley`, beside `first`, `last`, `linear` and `timeDecay` (half
life in days, default 7), with the journey and conversion counts. Shapley
runs on up to 14 channels.

- The report carries a `note` that attribution shows contribution,
  not cause. Keep it in the report.
- Read the spread across models. A channel whose credit changes a lot
  between first and last click is a channel whose role depends on the
  rule; that is the finding.
- Check journey volume. Under a few hundred converting journeys the
  Markov and Shapley numbers are unstable; show them with that note.
- Say: "Social opens journeys and search closes them; removing social
  would cut about a fifth of the conversion paths we can see."
- Do not say: "social caused 20 percent of sales." Untracked people,
  walk-ins and WhatsApp leads are not in the paths. For cause, point to
  a lift test (LT1).

## Experiment (AB1)

`readout` returns the sample ratio check (`srm`), the frequentist and
Bayesian readouts, a `verdict` (`blocked`, `treatment-better`,
`control-better` or `no-call`) and notes. Separate calls give the rest:
`sequentialLooks` (the sequential boundary), `cuped` (the
variance-reduced estimate, if a pre-period metric was supplied) and
`sampleSizeProportion`, `minDetectableLift` and `daysNeeded` (the
plan).

- Sample ratio check first. A mismatch (`blocked`) means the split is
  broken; no readout counts ([test statistics](test-statistics.md)).
- Read the sequential boundary if anyone looked early. Looking is
  fine with a sequential rule; calling a win from a fixed-sample p
  value at an early look is not.
- Use the Bayesian chance to beat control as a plain-language aid, not
  as a second chance to pass a test the frequentist readout failed.
- CUPED only helps when the pre-period metric predicts the outcome.
  Check the correlation; if low, it did nothing.
- Say: "Variant B lifted conversion by 0.6 points (interval 0.1 to
  1.1) on 11,400 visitors per arm; ship."
- Do not say: "B is 97 percent better" from a relative lift on a small
  base, or any claim about revenue if the test was sized for
  conversion.

## One report, four tools

When more than one tool has run, put them side by side with each
one's question and limit. Where they disagree, the lift test outranks
the model, and the model outranks attribution, for questions of cause
[judgment]. Say which one you trust and why.

## Vendor lift tools, read 2026-12-14

- **Meta Conversion Lift** [S19513]: as a guide, the account needs a
  campaign started in the past year with 5,000 USD or more spend and
  at least 500 conversions on a 1-day click, 7-day click or 1-day
  view setting; longer than 90 days, the need scales (180 days: 10,000
  USD and 1,000 conversions). Self-serve also needs signal quality:
  Conversions API with any event above Event Match Quality 5, or a
  supported low-funnel or app-install source. Test and control groups
  are randomised on eligibility to see the ad (intent to treat), so
  the test group includes people who never saw it; lift is estimated
  on the whole group, and intervals come from Bayesian models. Meta
  advises against the post-test conversion window unless a holdout
  stays. Small UAE accounts rarely reach 500 conversions: say "not
  eligible", not "no lift".
- **Google Conversion Lift** [S19512]: not open to all accounts; ask
  the Google representative. Two study types: user-based (groups from
  aggregated user attributes) and geography-based (supports offline
  data). Reported: incremental conversions, relative lift,
  incremental value, incremental cost per action and incremental
  return on ad spend (user-based); incremental return, conversions,
  value and cost (geography-based).
- Reading rule: a vendor lift number measures that vendor's ads on
  that vendor's users; do not add two vendors' lifts, and do not
  compare to the model without the interval [judgment].

## Choosing what to read first

- Model says "shift": read `trust.level`, then whether spend moved,
  then intervals; only then the shift. A model fitted without an
  experiment is a hypothesis; Robyn and Meridian both document
  calibrating to experiments for that reason [S14317][S14318].
- Test says "no clear lift": read the minimum detectable lift before
  writing "no effect".
- Attribution says one channel wins: read how many journeys and
  whether the rule changes the rank.
- Two tools disagree: the lift test decides cause; the model decides
  budget shape; attribution describes paths.

## Traps

- Reporting a ROAS with no interval: a mix model gives credible
  intervals by design [S14318]; drop the point and quote the range.
- Reading model contribution as incremental sales when the baseline
  has no control for brand search or season.
- Applying a lift result from one season to another.
- Treating `hold` as "the channel is fine"; it means the evidence
  did not clear 80 per cent.
