# Google Ads mechanics: campaign types, search structure, feeds

Verified: 2026-12-14. Read when you must choose a campaign type for a
brief, challenge a specialist's account structure, or judge a feed.
The builds sit in the ppc-specialist pack (named only; this file is the
senior's view of what each type is for). Bidding is in
[bidding](bidding.md); Performance Max is in [pmax](pmax.md).

## What each type is (as Google lists them)

Google names these types: Performance Max, Search, Display, Video,
App, Shopping (or Performance Max with a Merchant Center source) and
Demand Gen [S9000]. The facts that decide a choice:

- Search: text ads for people searching now; set up needs keywords and
  text, no creative files. Google says to consider the leads goal when
  the sales cycle is long [S9000].
- Performance Max: one campaign across all Google inventory, steered
  by goals, assets and audience signals. It shows as an option only
  when the goal is Sales, Leads or Local store visits; to see every
  type, create a campaign without a goal's guidance [S9000].
- Video has six subtypes (drive conversions, reach, views, ad
  sequence and more); only "drive conversions" is built for sales and
  leads [S9000].
- App campaigns: installs, engagement, pre-registration [S9000].
- Shopping needs a Merchant Center account with the product data
  first [S9000].

## Search structure

Rule: one campaign per business goal and budget line; ad groups by
intent, not by keyword count; the match type is a lever for how much
you let the system infer, not a quality grade.

Match types: broad matches searches related to the keyword, taking
account of recent searches, landing page and the other keywords in the
group; phrase matches the meaning of the keyword; exact matches the
same meaning or intent and gives the most steering but the fewest
searches. Broader types include what narrower ones catch [S9003].
Google says broad match should be used with Smart Bidding [S9003].

Starting point [judgment]:
1. Exact and phrase on the 10 to 30 terms the client sells, in a
   campaign with a manual or capped strategy.
2. Broad match only where conversion tracking is verified, a Smart
   Bidding strategy is allowed (see [bidding](bidding.md)) and the
   negative list is ready on day one.
3. Review the search terms report weekly for the first month; add
   negatives for intent that cannot buy (jobs, free, wrong service).
4. Exact-match keywords win the auction over Performance Max when a
   query hits them [S9001]; use that to keep brand terms in Search.

Depart: with a budget under about AED 100 a day, one campaign and few
keywords is better than a split that starves each part [judgment].
Trap: broad match under manual bids, which is the pairing Google tells
you not to use [S9003]. Trap: judging a keyword by its own cost per
click instead of by the cost per qualified result.

Query management: three lists, kept in the account log: negatives by
campaign, a shared negative list for the account (brand-safety and
jobs terms) and a "watch" list of queries to test. A senior reads the
search terms report for what the system learned, not only for waste.

## Shopping and the feed

The feed is the targeting. Required attributes include id and title
(title: plain text, up to 150 characters) [S9004]; a missing required
attribute stops the product serving in ads and free listings [S9004].
Order of repair for a weak shopping account [judgment]:
1. Disapproved and limited items: fix before any bid change.
2. Titles: the product type, brand, key attribute (size, colour,
   model) in the first 70 characters, because the rest may be cut.
3. Identifiers (GTIN, brand, MPN) where the product has them.
4. Product type and the product category value, kept consistent.
5. Price and availability matching the landing page exactly; a
   mismatch is the commonest cause of disapproval.
6. Custom labels for margin band, bestseller, season, so the bid
   target can differ by label (see [bidding](bidding.md), margin).
Never spend on bid tuning while the feed is the problem.

## Choosing

- Clinic leads, AED 150 a day, one city. Fits: Search, exact and phrase. Does
  not fit: Performance Max (too little data; feeds no product). Near
  alternative: Demand Gen: no intent signal, a later reach step.
- Online shop, feed of 800 items, margin varies. Fits: Shopping or PMax with
  feed, custom labels. Does not fit: Search only (misses product listings).
  Near alternative: Search plus Shopping split: right at scale, wrong while one
  budget.
- App for a delivery brand. Fits: App campaigns. Does not fit: Search. Near
  alternative: Video action: use after installs have data.
- Brand launch, reach in the Emirates. Fits: Video reach, Demand Gen. Does not
  fit: Search alone. Near alternative: Display: cheap reach but weak
  verification (see [verification](verification.md)).
- Long-cycle B2B. Fits: Search with leads goal, then offline import. Does not
  fit: PMax before import exists. Near alternative: LinkedIn: see
  [platforms](short-video-and-b2b-platforms.md).

Write, for the brief in hand, why the chosen type fits and why the
nearest alternative does not. A choice without the why-not is not
signed.
