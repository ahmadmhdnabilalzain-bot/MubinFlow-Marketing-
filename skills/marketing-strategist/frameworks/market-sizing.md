# Market sizing sanity checks

Verified: 2026-12-14 (Keyword Planner pages read that day [S13532][S13533];
UAE statistics pages could not be read, see "Numbers to keep").

## When to use

To test whether a goal is reachable in the market, to choose between
segments, or to challenge a number. Do not use to impress; size only
the part the client can serve and reach.

## How

1. **Define the served market**: product, place (emirate or area),
   segment, price band. Write it as a sentence.
2. **Top-down**: population or households or companies in scope, times
   the share that buys the category in a year, times purchases per year,
   times average price. Use official counts where they exist, dated
   (UAE population figures vary by source and series; see [UAE](../uae.md)).
3. **Bottom-up**: number of providers (count them on maps and
   directories) times typical capacity (jobs, consultations, orders)
   times price. Or: searches per month for the category times click and
   conversion rates.
4. **Triangulate**: the two estimates should land within a factor of 2.
   If not, find which assumption differs and test it.
5. **Compute the share the goal needs**: goal divided by served market.
   A goal needing more than 5% of a local served market within a year
   is aggressive; more than 20% needs a stated reason (new demand,
   weak rivals). [judgment]
6. **State uncertainty**: give low, mid, high; never one number.

## Search-led sizing with Keyword Planner: the settings

Keyword Planner needs a Google Ads account with billing entered for
even its basic ideas feature [S13532]. Settings that change the number:

- Location: set the emirate or area, not "UAE", when the client serves
  one place; add "Nearby" only if the client serves it [S13533].
- Language: set it per run. Arabic and English queries are different
  keyword lists; run each and add, and do not assume the Arabic list is
  a translation [S13533][judgment].
- Network: "Google" for Search only; "Google and search partners" adds
  Maps and partner sites, so volumes differ [S13533].
- Date range: use it to read a seasonal peak month or a trend; for a
  yearly size take twelve months and say so [S13533].
- Platform breakdown: computers, phones and tablets; use phones for a
  mobile-led offer [S13533].
- Filters: monthly searches, top-of-page bid low and high, competition,
  organic and ad impression share [S13533]. The bid range gives a cost
  floor for the budget check.
- Forecast: refreshed daily from the last 7 to 10 days and adjusted for
  seasonality; the page advises weekly planning when markets are moving
  [S13532]. A forecast is not a size: it depends on your bid, budget, ad
  quality and landing page [S13532].

Rule: Keyword Planner gives searches, not buyers. Multiply by the click
and conversion rates you have measured, or mark them [judgment]; never
by a vendor "average".

## Sizing an uncertain product: ranges that combine

Give every factor a low and a high, not a point. If each factor is
uncertain by a multiplier (for example "households, 1.2 times either
way"), independent errors do not stack in a line; the combined factor is
about exp of the square root of the sum of squared logs of the
multipliers [judgment, standard error propagation]. Run here: four
factors of 1.2, 1.5, 1.5 and 1.2 combine to about 1.9 either way; five
factors of 1.3, 2, 1.5, 1.2 and 1.5 combine to about 2.6. So a five-step
size built from honest guesses is only good to within a factor of 2 to 3:
report the range, and use it to rank segments, not to promise a figure.

Decision rule: if the goal sits inside the low-to-high range, the goal is
plausible; if it needs the top of the range, it is a stretch and the plan
needs a second route; if it is above the high, change the goal.

## Sanity checks

- Niche audience: a platform's audience figure is relative size, not
  people. Use a reach test the client has run, or propose one for them
  to approve ([Costed reach test](../playbooks/situation-analysis.md),
  step 4b), before sizing from it.
- Search-led: monthly category searches multiplied by realistic click
  share (about 30 to 40% of searches click an organic result and fewer
  click ads; judge from your own Search Console data) and conversion
  gives a ceiling for search-captured leads. [judgment]
- Capacity: a clinic with three doctors has a fixed consultation count;
  more demand than slots is a pricing and scheduling problem, not a
  marketing one.
- Repeat: the share of revenue from repeat customers sets how much of the
  goal is acquisition.
- Tourism-driven demand: residents and visitors are different markets
  with different seasons; size them separately (see
  [seasonality](seasonality-planning.md)).

## Worked mini-example: Sahaab Skin Clinic

Goal: from 55 to 95 consultations a month, 40 more. Bottom-up check on
search: suppose the head terms for laser and acne treatment in Dubai
total about 9,000 searches a month [judgment; replace with Keyword
Planner ranges]. If 35% click a result and 6% of clickers enquire,
that is about 190 enquiries a month across all clinics. To book 40 more
consultations at a 40% enquiry-to-booking rate the clinic needs about 100
more enquiries, over half of the search market: not plausible from
search alone. Conclusion: the goal needs reach beyond search (content,
social, referrals, reviews) and the plan must say so.

## Failure modes

- Total market treated as target market. Fix: segment and reach.
- A top-down figure from a vendor report with no method. Mark X-tier,
  cross-check.
- Ignoring that platform audience counts overlap (see
  [media planning](media-planning.md)).
- Mixing population series or dates.

## When to depart

- A new category with no searches yet: size by the job, not the keyword
  ([jobs to be done](jobs-to-be-done.md)), through providers and
  substitutes the buyer uses now.
- Under 20 likely buyers a year (a B2B niche): list the named accounts
  one by one instead of sizing a market.
- A client who wants one big figure for a deck: give the range and the
  method line; a single figure invites a target built on it.

## Choosing

- Local service (clinic, tutoring, home care), one emirate. Fits:
  bottom-up from counted providers and their capacity, checked against
  search volumes from Keyword Planner at emirate level. Does not fit:
  a national top-down (too coarse). Near alternative: a costed reach
  test: shows reachable demand at a real price.
- Online shop selling across the UAE. Fits: top-down from category
  spend times share, checked with search volumes in both languages.
  Does not fit: a bottom-up count of shops. Near alternative: marketplace
  category rank data, if the client sells there.
- New-to-market product. Fits: a job-based size and a small costed test
  before any figure. Does not fit: Keyword Planner volumes (little
  existing search). Near alternative: a landing page and ads test for
  interest: shows intent, not size.
- B2B with a short list of target firms. Fits: an account list and the
  win rate. Does not fit: a market-share model. Near alternative: LinkedIn
  audience counts, as a rough upper bound only (reach is not buyers).

## Numbers to keep

Population counts and audience sizes change often; cite and date them
every time ([UAE](../uae.md)). Not read today: the federal and Dubai
statistics sites returned a block page (403 or rejected) on every try, so
this file gives no population or household figure. The agent gets the
current UAE figure on the day from the official statistics centre and
dates it. Foreign population or market shares are never used here.
