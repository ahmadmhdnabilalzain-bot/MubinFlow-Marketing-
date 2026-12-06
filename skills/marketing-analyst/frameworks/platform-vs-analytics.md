# Framework: why platforms and analytics disagree

Verified: 2026-12-06.

## When to use
Whenever two systems report different numbers for the same thing.
Always run it before telling a client a channel "underperforms".

## The causes, in the order to check
1. **Different definitions.** A platform "result" is the campaign's
   optimisation event; analytics counts key events. Align the event
   first.
2. **Different attribution.** Meta windows are 1-day click, 7-day
   click, 28-day click and 1-day view, with 7-day and 28-day view
   removed on 12 January 2026 [S110]. Google Ads defaults to
   data-driven attribution and reports on the click date [unverified][S116].
   GA4 uses its own model and a 30-day acquisition or 90-day other
   lookback [S10]. Platforms credit themselves; analytics gives each
   sale to one source. Platform totals summed across channels exceed
   real orders.
3. **Different dates.** Google Ads assigns a conversion to the date of
   the click, so recent days look low and later get revised [S116].
   "By conversion time" fields give the other view [unverified]. Meta
   insights settle after about 28 days [S111].
4. **Different time zones.** Account time zone against Gulf time
   (UTC+4, no daylight saving) [S47]. Check that a known order lands
   on the same date.
5. **Consent and browsers.** Denied-consent users are missing or
   modelled in analytics; platform tags may use enhanced conversions to
   recover some [S119]. Safari caps script-written storage at 7 days
   and 24 hours after tracker link decoration [S134].
6. **Bots, internal traffic, duplicates.** Test traffic and double
   firing inflate one side.
7. **Offline and cross-device.** Phone, WhatsApp and in-store outcomes
   appear only where you import them.
8. **Thresholding and sampling** in analytics; see the
   [data model](analytics-data-model.md).

## Tolerances `[judgment]`
These are working limits for UAE small accounts; record the observed
ratio in the plan and use it for this client.

- Spend: platform invoice against the connected table, within 0.5%.
- Sessions or clicks: analytics sessions are 60 to 95% of ad clicks;
  below 60% suggests slow pages, blocked tags or wrong tagging.
- Outcomes, analytics against the store or CRM: within 10% is normal;
  10 to 25% needs the cause named; above 25% means do not report a
  cost per outcome until fixed.
- Outcomes, platform against analytics: platform higher by up to 30%
  is typical when view or multi-day windows apply; above 50%, check
  duplicates and the window.

## Which number answers which question
- "Did money come in?" Store, bank or CRM. Always the anchor.
- "Which channel brought new people?" Analytics, first-touch view,
  stated model.
- "Which campaign should get more budget?" Platform data at campaign
  level, calibrated by the CRM ratio; add a lift test where possible
  ([media mix](media-mix-incrementality.md)).
- "What did we pay per outcome?" Spend over the anchor outcome; show
  platform CPA beside it.

## Worked mini-example
Rimal's May week: Meta reports 148 purchases at AED 138 average; GA4
shows 96 purchases from Meta; Shopify shows 301 orders in total, 82
tagged to Meta by discount code and UTM. Cause check: Meta counts
1-day view; GA4 loses consent-denied users; COD orders confirm late.
Decision: report Meta CPA on Shopify-tagged 82 (low bound) and GA4 96
(central), show Meta's 148 as platform-claimed. Gap 148 to 96 = 54%:
above 50%, so check double firing; found the purchase tag firing on
refresh. After the fix the gap fell to 28%.

## Failure modes
- Choosing the source that flatters the client.
- Reconciling once, then never again; sources drift after each site
  release. Re-run monthly.
- Explaining a gap with "tracking prevention" before checking
  duplicates and time zone.
