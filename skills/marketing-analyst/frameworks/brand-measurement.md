# Framework: brand measurement for a small market

Verified: 2026-12-10. Facts tagged `[unverified]` were read in search
summaries, not on their own page; they are on the re-read list in
`docs/verification/marketing-analyst.md`.

## When to use
The client asks "is the brand getting stronger", a campaign is meant to
build demand rather than close it, or someone proposes a tracker, a
lift study or a mix model. Not for a client whose only goal is leads
this quarter: read [media mix](media-mix-incrementality.md) and the
weekly playbook instead.

## What to measure, in order of cost
1. **Free and weekly: share of search** (below), branded search
   volume, direct traffic, Business Profile "direct" searches.
2. **Cheap and quarterly: a short tracker** of 5 to 6 questions.
3. **Platform brand-lift study**, only for one big burst.
4. **Mix model**, only past the tests at the end of this file.
Start at step 1 and move down only when the decision needs it.

## Brand tracker: the five measures
Ask the same questions, in the same order, of the same kind of person.
- Unaided awareness: "Which [category] brands in the UAE can you
  name?" Open answers, coded by hand; accept Arabic and English spellings.
- Aided awareness: list the brand among 8 to 10 real competitors.
- Consideration: "Which would you consider next time?"
- Mental availability: "Which comes to mind when [buying situation]?"
  Use 3 to 5 situations the strategist chose, not features.
- Purchase in the last 3 or 12 months, as the category's cycle needs.
Mental availability, not "love", is the measure that moves with
sales over years: more people with more cues to think of the brand
(Ehrenberg-Bass) `[unverified]`. Do not add liking or "values" scales
unless the strategy names them.

## Sample sizes a small client can afford
Margin of error at 95% for one share near 50%: 1.96 x sqrt(0.25 / n).
- n = 300: about +/-5.7 points. n = 500: +/-4.4. n = 1,000: +/-3.1.
Comparing two waves, each of n, with a share near 20%: the gap must
exceed 1.96 x sqrt(2 x 0.2 x 0.8 / n).
- n = 400 per wave: gap must exceed about 5.5 points.
- n = 1,000 per wave: about 3.5 points.
Rules `[judgment]`:
- A small brand moves awareness by 1 to 3 points a year; a 400-person
  tracker cannot see that. Say so before buying it.
- Use one wave of 400 to 500 as a baseline, then repeat only after a
  burst expected to move awareness by 6 points or more.
- Quote every share with its margin; never rank brands whose margins
  overlap.
- Cut by emirate or language only when each cell holds at least 100
  people; otherwise report one number and say why.
- Weight to the UAE population mix of nationality and gender only if
  the panel's own quotas fail; see `uae.md`. Panel quality for Arabic
  and for blue-collar residents is thin; label the sample's coverage.
Cost is the buyer's choice and the owner's decision (money): the analyst
writes the questionnaire, the sample rule and the pass line, not the
purchase.

## Platform brand-lift studies
- Meta and Google run surveys on exposed against held-out people, so
  they are randomised tests of the platform's own ads `[unverified]`.
- They need budget. Google's Brand Lift help page sets a minimum
  across 10 days that rises with the questions measured; for the UAE
  it lists US$5,000, US$10,000 and US$20,000 for 1, 2 and 3
  questions, and US$10,000 for 1 question in the US [S213]. A burst
  below the minimum is not eligible; above it, a small burst may
  still be too thin to show a lift `[judgment]`.
- Rules: ask for the design (question, sample, significance level,
  confidence interval) before the launch; accept a study only if the
  question matches the strategy's KPI; read "no significant lift" as
  "not detected", not "no effect". The platform grades its own work,
  so never present a lift study as independent proof.
- Read it with sales: a lift on ad recall with no movement in branded
  search or orders in the following 4 to 8 weeks is a weak result
  `[judgment]`.

## Share of search as a cheap proxy
Share of search is a brand's search volume divided by the total for
the brands in its category, from Google Trends data that is free
and goes back to 2004 `[unverified]`. Binet and Hankins found it
correlated with market share in cars, energy and handsets, leading by
about 6 to 12 months in those categories `[unverified]`.
How to run it:
1. List 5 to 8 competitors by the names people type, in English and in
   Arabic; compare them in one query window (Trends scales to 100 per
   window).
2. Remove names with other meanings (add a category word or exclude).
3. Use 12 months of weekly data; compare same-period years.
4. Report the share, the trend and the gap to market share where known.
Worked example (fictional Rimal Roastery; index figures are
illustrative): Rimal 18, three rivals 41, 27, 14 on a total of 100.
Rimal's share of search is 18%. Last year it was 14%; with the gap to
the strongest rival cut from 29 to 23 points, say demand is
building, then check orders for the next 6 months.
When it fails: a small category with under about 1,000 searches a
month gives noisy Trends data; a name shared with a place or a word;
a brand that is mostly found on Instagram, Amazon.ae or Noon, not on
Google; a promotion week. In those cases report "not measurable" and
use branded queries in Search Console instead.

## The 60:40 context
Binet and Field's IPA work finds the best long-run mix near 60 per
cent brand building and 40 per cent activation across categories,
varying by sector and brand age `[unverified]`. It is a prior for
planning, not a target for a small client with a 90-day payback goal;
Rimal at AED 210,000 monthly revenue cannot fund 60 per cent on
brand `[judgment]`. Use it to explain why short-term return falls when all spend
moves to activation, and let the strategist set the split. Pointer:
the measure of record for brand work is "did mental availability
move", not ROAS.

## Reading brand and sales together
1. Chart branded search, share of search and orders by week, with
   campaign dates.
2. Expect brand work to lag by weeks; judge with 8 to 12 weeks of
   data `[judgment]`.
3. Control for the calendar: Ramadan, Eid, summer and White Friday
   move searches without any campaign.
4. If brand metrics rise and sales do not, check the offer, price and
   stock before blaming the creative.
5. If sales rise and brand metrics do not, the lift is probably
   activation or a promotion, and will fade.

## Mix models at a small budget
Google Meridian and Meta Robyn are open source, take no personal
data, and can take lift tests as priors [S66][S67]. Meridian's pages
note that two years of weekly data is only 104 points and a low
sample-size case for a model with many channels `[unverified]`.
Do not build one unless all are true:
- 2 or more years of weekly data on spend and outcome;
- at least 3 channels with spend that changes by 30% or more across
  weeks `[judgment]`;
- one or two lift or geo tests to calibrate it [S64];
- a decision it can change, such as a 20% reallocation;
- someone will keep it fresh every quarter.
Fixture clients fail the first two. Instead: simple spend-against-
outcome plots, on-off tests and the holdout design in [media
mix](media-mix-incrementality.md). If the client insists, run a
model as a labelled exploration with intervals, and never publish one
ROI figure per channel.

## Failure modes
- Buying a tracker too small to see the change it was bought for.
- Quoting brand lift as sales lift.
- Share of search on a name that is also a common word.
- Treating a 60:40 split as a rule.
- A mix model on a flat budget: every channel looks insignificant.
