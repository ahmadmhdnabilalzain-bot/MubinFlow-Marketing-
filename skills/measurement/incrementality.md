# Incrementality

Verified: 2026-12-14 (vendor pages re-read; two lines unconfirmed,
marked). Minimums and access rules are set by the
platforms and change; re-check before promising a study.

Use when asked whether a channel truly adds sales beyond what would
have happened anyway, when platform and analytics numbers cannot settle
a budget argument, or when planning a holdout, geo test or lift study.
Attribution describes paths; incrementality estimates cause (see
[attribution](attribution.md)).

## Map

- Lines 22-36: what the question is.
- Lines 37-80: which method, best to weakest.
- Lines 81-109: what a small advertiser can do.
- Lines 110-127: a holdout worked case.
- Lines 128-143: checklist for any test.
- Lines 144-154: how to read a result.
- Lines 155-164: what usually goes wrong.

## The question

The agency tools are `packages/lift` (matched markets, power, readout:
`matchMarkets`, `minimumDetectableLift`, `readout`; a held-out
audience: `holdoutMdl`, `inHoldout`) and `packages/mix-model`
(`runMixModel`). Pick between them and read their output with
[choosing a method](choosing-a-method.md) and
[reading results](reading-method-results.md).

Incremental conversions = conversions with the ads minus conversions
that would have happened without them. **Incremental ROAS** = incremental
conversion value / spend. A channel can have a high attributed ROAS and
a low incremental ROAS, typically brand search, retargeting and email
to existing buyers, where many people were already going to buy.

## Methods, from best to weakest

1. **Randomised holdout at the person level**: a random share of the
   audience is withheld from the ads; compare conversion rates.
   - Platform lift studies run this for you. Meta's Lift Study splits
     accounts into test (sees ads) and control (does not) to estimate
     incremental conversions; a random test group sees the ads and a
     control group does not [S18011]. Access is limited, and breakdowns
     needing at least 100 conversions across both groups [S9] is not on
     the page read today [unverified, 2026-12-06 reading]. TikTok's
     Conversion Lift Study is a managed test against control, set up
     through TikTok representatives, with minimum spend and a run
     length that the page leaves unstated [S16]. Google's Conversion
     Lift based on users (home for these minimums: the paid specialist
     pack, bidding file) is not available to all accounts, needs a
     campaign budget of at least USD 5,000 and at least 1,000 observed
     conversions a month [S18008]. A run of at least 7 days (over 14
     recommended) and a 7 to 14 day pre-period were read on 2026-12-06
     [S93] and are absent from the page today [unverified].
   - Owned channels (the client runs these; we sell no email or WhatsApp
     campaigns): hold out a random 10 to 20 percent of its list from a
     campaign; compare purchases in the window.
2. **Geographic experiment**: non-overlapping regions are assigned at
   random to treatment and control; treatment regions receive the ads
   through geo-targeting [S113]. Google's open-source Meridian GeoX
   frames holdback, go-dark and heavy-up designs and needs daily
   geo-level results before the test [S95].
3. **Matched-market or synthetic control**: when you cannot randomise,
   build the control as a weighted blend of untreated regions that
   matches the treated region before the intervention [S114].
4. **Difference in differences**: compare the before-and-after change in
   the treated group with the same change in a control group; it needs
   parallel trends, meaning both groups would have moved alike without
   the treatment [S115].
5. **Time-based on/off (pulse) tests**: switch spend off for a period
   and compare. Cheap, but confounded by seasonality, promotions and
   delayed effects; run at least two full on/off cycles and treat the
   result as directional [judgment].
6. **Marketing mix modelling**: statistical model of spend against
   outcomes over time. Meridian calls its sizing guidance "rough and
   directional": a national model with 26 parameters and two years of
   weekly data (104 points) has four points per parameter, too few;
   three years (156) gives about 15 [S18009][S94][S96]. Meta's Robyn
   asks for at least two years of weekly data and one variable per ten
   observations [S18010][S117]. Robyn is open source under an MIT
   licence [S10]. Not for a client with under two years of data.

## Can a small advertiser use them?

Rarely at platform level; often at a coarse level. Evidence on power:
a study of 25 field experiments with about USD 2.8 million in ad spend
found the median confidence interval for return on investment was more
than 100 percentage points wide, and informative tests could need
millions of person-weeks of exposure [S116]. The practical meaning: with
small budgets and low conversion rates, a test often cannot tell a
profitable channel from an unprofitable one.

Decision rules [judgment]:
- Platform lift studies: only when the platform's stated minimums are
  met (above; the home for learning-phase volumes and conversion-lift
  minimums is the paid specialist pack, its bidding file: quote that
  file's figures, not these). Sahaab at AED 25,000 a month and Daleel
  at AED 18,000 do not meet Google's USD 5,000 campaign-budget and
  1,000 conversion minimums [S93]; do not promise a lift study.
- Randomised email or SMS holdouts: possible for any client with a list
  of several thousand and a meaningful purchase rate; size them first
  (see below).
- Geo tests: need many comparable regions. UAE advertisers have few
  (emirates, or districts for a one-city business). Use them for
  national brands (Rimal across the emirates) and not for a single-clinic
  business in one district.
- When no test is feasible, use a pulse test on one channel and
  triangulate with blended efficiency and the three-number method.
- Always run the sample-size arithmetic before spending on a test (see
  [test statistics](test-statistics.md)).

### Worked example: holdout for Rimal's email list

The list holds 9,400 addresses but only 6,100 have consent on record
(fixture); the mailable base is 6,100, so size the test on that. Hold
out 10 percent = 610; treatment 5,490. Assume the purchase rate in the
window is about 2.5 percent for both groups.
- To detect a rise from 2.0 percent to 3.0 percent with 80 percent
  power at the 5 percent level, equal groups need about 3,822 each (7.849
  x (0.0196 + 0.0291) / 0.0001, see [test statistics](test-statistics.md)).
- With 610 against 5,490 the smallest detectable absolute difference
  is about 1.9 percentage points (2.8 x sqrt(0.025 x 0.975 x (1/610 +
  1/5490))): a 75 percent relative lift.
- Reading: a 10 percent holdout on this list cannot show a lift smaller
  than about 1.9 points. Either run the test across several sends and
  pool them, enlarge the holdout, or accept a directional answer.
  Measure the holdout on orders, not opens: 62 percent of the list's
  opens come from Apple Mail (fixture), so opens are inflated.

## Choosing

- Owned list of several thousand with consent: a randomised holdout,
  sized first. Not a platform lift study.
- Spend above the platform minimums (USD 5,000 budget, 1,000
  conversions a month for Google) and a request through the account
  representative: a platform lift study [S18008]. Below them it does
  not suit the brief.
- National brand across emirates with daily geo data: a geo test or
  matched markets. A one-site business does not suit it.
- A year or less of data and no test possible: a pulse test on one
  channel and the three-number method. Marketing mix modelling does
  not suit under two years of weekly data [S18010].
- Two or more years of weekly data, several channels, budget to
  re-allocate: a mix model, checked against any holdout result.
- Decision size: a cheap reversible budget move needs a directional
  answer; a move of most of a budget needs a randomised result.

## Designing any test (checklist)

1. State the decision it informs and the metric (incremental orders or
   qualified leads, not clicks).
2. Randomise at the unit that cannot cross over (person, household,
   region); check that treatment and control match before the start.
3. Fix the sample size, the duration (whole weeks) and the stop date in
   advance.
4. Hold everything else constant: no new promotion in one arm only.
5. Check the allocation (sample-ratio check in
   [test statistics](test-statistics.md)).
6. Report the lift with its interval, not the point only; state the
   incremental cost per acquisition = spend / incremental conversions.
7. Record the result and its date; effects drift as audiences and
   creative change.

## Reading a result

- Lift % = (conversion rate treated - conversion rate control) /
  conversion rate control.
- Incremental conversions = lift x control rate x treated people (or the
  platform's estimate).
- Incremental CPA = spend / incremental conversions. Compare with
  break-even (see [unit economics](unit-economics.md)).
- A result inside the noise (interval spans zero) means "not shown",
  not "no effect". Say so; propose a bigger or longer test.

## Failure modes

- Contamination: the control group sees the ads through another channel
  or region spill-over. Detect by checking control exposure.
- Leakage in geo tests: people travel between emirates; use larger
  regions or buffer zones.
- Spend changes mid-test; promotions; stock-outs.
- Reading a pre-period difference as a lift: always compare against the
  pre-test trend.
- Running the test for too short a time: delayed purchases are lost.
