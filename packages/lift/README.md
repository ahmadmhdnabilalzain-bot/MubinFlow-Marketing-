# @payroll/marketing-lift

Lift tests: did the ads cause extra sales, and how many, with what
range. Three jobs, all in TypeScript with no dependencies.

1. **Design** (`matchMarkets`, `scoreDesign`): choose test markets and
   the controls that tracked them before the test, scored on days held
   out from the fit. Warns when a test emirate shares daily travellers
   with a control (`spilloverPairs`). Default geographies are the seven
   emirates and the six GCC countries (`DEFAULT_GEOGRAPHIES`).
2. **Power** (`minimumDetectableLift`, `powerCurve`): the smallest lift
   a test of a given length can see, the extra sales that means, and
   the return on spend the budget must produce to show it. Noise comes
   from placebo windows on the history before the test.
3. **Readout** (`readout`): weighted controls give the counterfactual;
   the answer is lift, extra sales, return on spend, each with an
   interval, plus a placebo p value and a plain verdict (`lift`,
   `no-clear-lift`, `decline`, `too-noisy`).

Audience holdout, when ads can be withheld from a random slice of
known people: `sampleSizePerArm`, `holdoutMdl`, `inHoldout` (a stable
hash split per test).

## Reading a result

- An interval that includes zero is "no clear lift", not "no effect".
- Lift holds for the markets and weeks tested. Say so.
- `too-noisy` means under two clean windows of history before the
  test. Gather more weeks or shorten the test; do not act on it.
- Fewer than eight placebo windows widens the interval and says so.
- Weights are non-negative and need not sum to one, so a small market
  can be matched by a big one at a fraction.

## Method and sources (read for method; the code is ours)

- google/matched_markets (Apache-2.0): pre-period fit decides which
  markets pair; design scored out of sample.
- facebookincubator/GeoLift (MIT): synthetic control per treated
  market group, power from placebo windows, lift and cost per
  incremental outcome.
- google/CausalImpact (Apache-2.0): counterfactual from controls and
  an interval on the cumulative effect. We take the interval from
  placebo misses, not from a Bayesian state-space model.

No code or text was copied; no `NOTICE` is needed.

## Not done here

Several test cells at once, staggered starts and non-negative
outcomes only (counts, sales). Run with real data only after the
client agrees the markets and spend; this package contacts nobody.
