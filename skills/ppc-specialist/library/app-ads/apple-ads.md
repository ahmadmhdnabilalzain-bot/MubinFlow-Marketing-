# Apple Ads (App Store advertising)

Verified: 2026-12-14.

Use when planning or auditing paid placements on the App Store.
Attribution of the installs it drives is in
[skan-adattributionkit](skan-adattributionkit.md).

## Placements

- Today tab: shows app name, icon and subtitle; the tap goes to a
  custom product page. [S41108]
- Search tab: a prominent ad at the top of the Search tab. [S41108]
- Search results: an ad at the top of results for a keyword; two
  bidding strategies, manual bids or a conversion-maximising option
  ("Maximize Conversions"), with keywords you pick or suggested ones.
  [S41108]
- Product pages: ads shown to people who scroll to the bottom of a
  product page, across all categories or chosen ones. [S41108]
- Pricing is cost per tap: you set the highest amount you will pay
  for a tap. [S41108]
- Apple states a 100 USD credit for new advertisers and a platform API
  and an Attribution API for download measurement. [S41108][S41110]
- Claims such as "70 per cent of visitors use search" and "over 60
  per cent conversion at the top of search" are Apple's own marketing
  figures; do not quote them as benchmarks for a client. [S41108]

## Account structure

- Campaigns hold ad groups. Search results ad groups carry bids,
  audience settings, keywords and negative keywords; other campaign
  types carry bids and audience only. [S41109]
- Search Match can be on or off, and a CPA cap can be set on a
  search results ad group. [S41109]
- Audience refinement: customer type, demographics, location; devices
  (iPhone, iPad); dayparting. The account time zone sets start and end
  times and reporting. [S41109]
- Keep each ad group to one keyword theme. [S41109]

Campaign type matters for the structure below. Read 2026-12-14 [S16623]: a
Maximize Conversions search results campaign creates its ad group with
Search Match on as a requirement and audience set to all eligible
users, and negative keywords can still be added; a Manage Bids
campaign keeps Search Match optional and a default max CPT bid. Use
Manage Bids for the brand and category campaigns that need exact
control, and keep Maximize Conversions for discovery [judgment].

## Recommended structure (judgment, on the settings above)

1. **Brand** (exact match on the app's own name and Arabic spelling):
   defensive, small budget, high conversion. [judgment]
2. **Category** (generic words that fit the app): the volume
   campaign.
3. **Competitor**: only if the client agrees; guideline 2.3.7 bars
   using trademarks in the app's own metadata, not bidding. [S41101]
   Check the client's legal view first. [judgment]
4. **Discovery** (Search Match on, broad): to harvest search terms;
   move winners to exact in the category campaign and add the rest as
   negatives. [judgment]
5. Separate English and Arabic keyword sets so reports show each. 
   [judgment]

## Decision rules

- Pair each ad group with the custom product page that matches its
  keywords ([product-page-variants](index.md)). [S41108]
- Judge on cost per install from the attribution partner and on
  in-app events, not on taps. Set the CPA cap only after 30 or more
  conversions in the ad group. [judgment]
- Do not read a tap-to-install conversion rate from a brand ad group
  as proof the channel works: those users were already looking for
  the app. Compare with organic installs on the same days
  ([incrementality in measurement](../../../measurement/SKILL.md)). [judgment]

## UAE availability

Apple's countries and regions page, read 2026-12-14 [S16624], lists the
United Arab Emirates. The placement page gives 91 storefronts for Today
tab, Search tab and search results and 90 for product pages; whether the
UAE is in the product page set is not stated, so confirm in the Apple
Ads account before planning product page budget.

## Failure modes

- Search Match on in a brand campaign, spending on unrelated words.
- One bid for English and Arabic although competition differs.
- Counting reinstalls as new users: the Attribution API reports
  downloads and redownloads separately. [S41108]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Search term harvesting loop.** Run Discovery with Search Match
   on for two weeks; export search terms; move terms with two or more
   installs to exact in the category campaign; add terms with 20 or
   more taps and no installs as negatives [judgment, thresholds are
   starting points].
2. **Brand defence sizing.** Bid on the app's own name only as high
   as needed to hold top position; cut when organic rank is already
   first, then confirm installs held [judgment].
3. **CPA cap after learning.** Set at the margin-based payback figure
   and lower in 10 percent steps; a cap set too low starves delivery
   [judgment].
4. **Page-per-keyword-theme.** Give the category ad group a custom
   product page whose first screenshot answers the keyword's intent;
   read conversion by page, not by campaign [S41108].

## Choosing
- New app, small budget: search results with exact match on brand
  plus five category terms. Not Today tab, a premium placement
  [judgment].
- Wanting installs for a category the app is new to: Discovery with
  Search Match on, capped daily spend. Not Maximize Conversions
  without 30 conversions of history.
- Reaching returning users with a feature update: product pages
  placement or in-app event cards, not search results.
- Client wants Android and iOS compared: do not; costs and
  attribution differ ([skan-adattributionkit](skan-adattributionkit.md)).

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S41110]
[S41109]
[S41101].
Not readable today (bot check, script-only page or empty): [S41108]. Lines
resting
only on them keep the earlier dated reading and are [unverified]. The S41108
address returned page not found on 24 December 2026.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
