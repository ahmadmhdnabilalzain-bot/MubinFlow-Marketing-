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
   data-driven attribution and reports on the click date [S118][S116].
   GA4 uses its own model and a 30-day acquisition or 90-day other
   lookback [S10]. Platforms credit themselves; analytics gives each
   sale to one source. Platform totals summed across channels exceed
   real orders.
3. **Different dates.** Google Ads assigns a conversion to the date of
   the click, so recent days look low and later get revised [S116].
   "By conversion time" fields give the other view [S117]. Meta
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

## Duplicate-event test
Run it before any other explanation when one platform reads far above
the rest, or after a tag or server-side change.
1. **Impossible-count rule:** one platform's purchases cannot exceed
   all orders in the order system for the same hours. A count above
   the total is duplication, not a good day. Done when the platform
   count and total orders sit side by side.
2. **Event ID:** browser and server events for one order must carry
   the same `event_id` and event name, so Meta can merge them
   [S229]. Check a test order: two events, one ID, one merged result.
3. **Deduplication rate:** read Events Manager for the share of
   server events matched to browser events. Near zero after a server
   change means the IDs differ or one side has none.
4. **Fix and re-test:** the tag owner adds the shared ID; place a test
   order; the count should rise by one, not two.
5. **Limits of any correction, and the daily ratio check.** After a
   correction (for example dividing by an inflation factor) write its
   limits: it is an average; it is uneven across campaigns (a
   retargeting campaign can double count more than prospecting); it
   cannot repair events with no shared id. Then run the daily ratio
   check: `dup-ratio` on each day's platform purchases against
   backend orders, with an amber and a red level quoted from
   "Tolerances", an owner and a stop rule
   ([anomaly alerts](../playbooks/anomaly-alerts.md)). Until the id is
   fixed the decision uses the backend and the blended return. Record
   the instruction, who gave it and the date. Worked:
   [Libas Boutique](../examples/dup-correction-libas.md).
Worked: Meta 330 purchases, shop total 214 orders in the hour: 330 /
214 = 1.54 orders per order at most one platform can claim, so at
least 116 are duplicates. Compare the order rate before the release.

## Tolerances
One table of reconciliation tolerances lives in the shared
[measurement](../../measurement/SKILL.md) pack (data-quality checklist
file). Use it; record the ratio you observe for this client in the plan
and watch for a sudden change in it.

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
(central), show Meta's 148 as platform-claimed. The gap from 148 to
96 is the largest in the account's history, so check double firing:
the purchase tag fired on page refresh. After the fix the gap fell to
28%.

## Failure modes
- Choosing the source that flatters the client.
- Reconciling once, then never again; sources drift after each site
  release. Re-run monthly.
- Explaining a gap with "tracking prevention" before checking
  duplicates and time zone.
