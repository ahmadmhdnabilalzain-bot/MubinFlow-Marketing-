# Demand creation and demand capture

Verified: 2026-12-14 (Performance Max help read that day [S15714]).

Use this when setting channel roles, judging a channel's report, or
deciding whether to cut brand or retargeting spend.

## The distinction

- **Capture** reaches people already looking: search, shopping, maps,
  marketplace listings, brand search, retargeting. It converts well
  and is capped by how many people search.
- **Creation** makes people want the category or the brand before
  they search: short video and social (creators, outdoor and PR are
  advice only, not sold). It converts poorly in-platform and is where
  growth comes from.

Capture harvests what creation planted. Cut creation and capture
shrinks with a lag of weeks; cut capture and nothing is harvested at
once. Judge each by its own measure.

## How channels feed each other

- Social prospecting raises branded search volume and direct visits
  within days. Read branded search impressions and direct sessions
  as lead indicators of creation spend [judgment].
- Search captures the demand that the client's own emails and organic
  posts create; credit goes to the last click unless you
  look at the paths.
- Retargeting mostly converts people who would have returned. Its
  incremental share is often small; test it with a holdout before
  funding more than 10 to 15 per cent of media [judgment].
- Organic search and paid search overlap on the same queries;
  paid can be stopped on queries where the brand already ranks first and
  the click would have come free, but only after a test.

## Reading the mix

Compute for each channel: spend share, claimed conversions, deflated
conversions ([blended against platform](blended-vs-platform.md)),
new-customer share, and marginal CPA. A healthy early mix for a
new brand has creation near 30 to 40 per cent of media; a mature
brand with strong search demand can run 15 to 25 per cent
[judgment].

## Brand-search cannibalisation

Cannibalisation is paying for clicks that would have arrived free.

1. Check the brand query share: if organic result is position 1 and
   paid brand has an impression share above 90 per cent, the paid
   click is mostly cannibalised.
2. Run a geo or time holdout: the PPC specialist switches off brand ads in
   half the regions (UAE emirates are natural splits) for two to four weeks.
   Done when total brand-query conversions, paid plus organic, are compared
   with the control regions.
3. Decide. Keep brand ads when a competitor bids on the brand, when
   the organic result is not position 1, or when ads carry offers,
   sitelinks or call extensions that lift conversion. Cut or cap
   them otherwise.

Performance Max and similar automated campaigns can serve on brand
queries. Google documents account-level negative keywords to stop
that, and brand exclusions for Performance Max [S8]. Without them,
the campaign's reported return includes cheap brand traffic that a
separate brand campaign would have taken; the blended result looks
better than the prospecting reality. Check the search-terms or
channel performance report for branded share before judging it
[S22].

## Worked example: Sahaab Skin Clinic

Paid search brand spend is AED 2,000 of AED 25,000 (8 per cent) on
queries for the clinic name; the organic result is position 1. A
four-week test alternates brand ads on and off by week. Combined
branded consultation requests (paid plus organic) are 6 per cent
lower in the off weeks: of about 18 requests a month, about one.
AED 2,000 for one extra request is far above the AED 260 ceiling.
Decision: cut brand to a AED 600 cap, keep it on the two doctor names
where a competitor also bids, and move AED 1,400 to treatment-intent
search. Record the test in the change log.

## Performance Max: capture and creation in one budget, read today

- It serves across Search, YouTube, Display, Discover, Gmail and Maps from
  one campaign [S15714]. So one report line mixes capture (search, brand
  queries) with creation (video, display); never assign it a single role
  without splitting the channel report.
- Priority: an exact match keyword in a Search campaign is served ahead of
  Performance Max when the query matches it; search themes rank with
  phrase and broad keywords [S15714]. Keep the brand campaign on exact
  match, or the brand traffic moves into the cheaper-looking campaign.
- Controls named by Google: brand exclusions, negative keywords, search
  themes, keywordless targeting, final URL expansion, text customisation,
  auto-generated video, placement exclusions [S15714]. Final URL
  expansion lets Google replace your landing page and write dynamic
  headlines; the advertiser stays responsible for accuracy and
  compliance [S15714]. For a regulated or claims-heavy client, leave it
  off and approve every generated text [judgment].
- Channel prioritisation sets tiers across inventory; Google surfaces are
  grouped as "Google channels", with Search partners and the Display
  network set apart with optional daily budgets [S15714].
- Audience signals guide learning; they do not restrict who sees the ad
  [S15714].
- Reporting: asset-level metrics, asset group, channel performance and
  placement reports exist [S15714]; read channel performance before any
  verdict on role.
- The budget panel offers Low, Medium and High suggestions to prevent low
  starts [S15714]; treat the Low figure as a floor, not a target.

## Choosing

- Early brand, no search demand: creation first (short video);
  Performance Max only after at least 30 conversions a month and with
  brand exclusions on [judgment].
- Mature brand with strong search: brand search on exact match, non-brand
  search, then Performance Max with brand exclusions to find new buyers.
  Near alternative: shopping-only for a feed-led shop.
- Lead-gen service with tiny volume: Search and Maps only. Does not fit:
  Performance Max, which needs conversion volume to learn.
- Client wants to cut brand ads: run the holdout above first.

## More traps

- Reading Performance Max return as prospecting return when brand search
  inside it is a large share.
- Final URL expansion sending traffic to an unfinished page.
- Judging creation channels on last-click return in the same week.

## When the standard move is wrong

- Early-stage brands with no search demand: do not fund capture
  heavily; there is nothing to harvest. Fund creation and measure
  by branded search growth.
- A small local service with a fixed diary (Daleel): creation spend
  has little value in a full diary; hold capture and maps only.
- Do not cut retargeting on the day a campaign shows low ROAS in
  isolation; first test incrementality.

## Failure modes

- Judging creation on last-click return and killing it, then
  watching search volume fade a quarter later.
- Counting the same brand-search conversion in search and in
  Performance Max.
- Reporting "new customers" without checking that they were not
  existing customers re-acquired by a coupon site.
