# Weekly performance analysis (`performance-report`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-11-30
- Author: `marketing-analyst`
- Status: draft
- Sign-off: `account-manager`, not yet given
- Period: 2026-W48
- Built from: `paid-report` v1, `social-report` v1, `lifecycle-report` v1,
  `publishing-log` v1; Shopify net revenue as the anchor

## Verdict
Revenue is AED 61,200, AED 8,800 (+17%) above the mean of the four
preceding weeks (2026-W44 to 2026-W47, same weekdays) and above the
three-standard-deviation limit. The week held the White Friday sale
(2026-11-27), so most of the lift is probably the sale; spend ran 13%
over the weekly plan. Data pulled at: 2026-11-30 08:00 GST. Comparison
basis: the four-week mean.

## Scorecard
Each KPI: this week; comparison (mean W44-47); change; target or pace;
status; source.
- Revenue (AED): 61,200; 52,400; +16.8%; limits 47,400 to 57,400 (four-
  week limits are a stopgap until eight weeks exist); act; Shopify.
- Orders: 420; 380; +10.5%; no target, pace as the mean; on pace; Shopify.
- Average order (AED): 145.7; 137.9; +5.7%; no target, pace as the mean; on
  pace; Shopify.
- Sessions: 21,400; 19,100; +12.0%; no target, pace as the mean; on pace;
  GA4.
- Conversion rate: 1.96%; 1.99%; -0.03 pt; no target, inside the interval;
  no reliable change; Shopify and GA4.
- Media spend (AED): 9,100; 8,300; +9.6%; weekly plan 8,077 (35,000 x 12 /
  52), actual 113% of it; watch; ad platforms.
- Revenue per AED spent: 6.73; 6.31; +6.5%; goal at least 4; on pace;
  Shopify and ad platforms.

## What changed and why
1. Growth came from traffic and basket size, not conversion.
   - What: bridge of the AED 8,800 change: traffic +6,310, average order
     +3,284, conversion rate -794 (sum 8,800).
   - Cause: probable. Sale traffic (sessions +2,300) and gift bundles
     lifted the basket from AED 137.9 to AED 145.7.
   - So what: the lift will not repeat after the sale.
2. Meta looks better inside Meta than outside it.
   - What: Meta reports 160 purchases against 98 in GA4: ratio 1.63, last
     month 1.53. Spend AED 5,300; cost per purchase AED 54 on GA4, AED 33
     in Meta.
   - Cause: probable, the usual view-window overlap; the tracking checks
     passed. Use AED 54 for decisions.
   - So what: raising budget on Meta's 160 would overspend.
3. Cash on delivery hides sale revenue.
   - What: 29% of orders are cash on delivery (mean 28%) and confirm late;
     the last two days are provisional.
   - Cause: cash on delivery orders confirm late and are counted when
     confirmed (confidence: confirmed).
   - So what: revenue may move by a few percent.

## Recommendations
Each: action; owner; impact (AED); period (days); kind; effort (days);
confidence; due; signal (how we will know it worked).
1. Hold Meta prospecting budget; `performance-lead`; impact AED 4,000;
   period 90 days; kind saving; effort 1 day; confidence 0.6; due
   2026-12-02; signal: spend flat in 2026-W49.
2. Extend the gifting bundle into December; `social-media-manager`;
   impact AED 9,000; period 90 days; kind revenue; effort 3 days;
   confidence 0.6; due 2026-12-07; signal: bundle share of orders above
   15%.
3. Add a cash-on-delivery confirmation step to the revenue view;
   `marketing-analyst`; impact AED 0; period 0 days (no money impact);
   kind none; effort 1 day; confidence 0.9; due 2026-12-04; signal:
   revenue ties to delivered orders.

## Data caveats
- GA4 purchases are about 61% of Meta-claimed purchases; size: 62
  purchases (160 minus 98); consent-denied users are missing, share Not
  known: read from the consent log on 2026-12-07.
- Returns from cash on delivery are not netted from revenue; size: Not
  known: Omar (operations and fulfilment) sends refused orders by
  2026-12-04.

## Open items
| Item | Owner | Due |
|---|---|---|
| Confirm or cap the 113% spend pace | `performance-lead` | 2026-12-02 |
| Watch the rebound toward AED 54,000 | `marketing-analyst` | 2026-12-07 |
| Below AED 47,400: anomaly playbook | `marketing-analyst` | 2026-12-07 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `account-manager` | Use the verdict; nothing is sent | 2026-11-30 |
| `performance-lead` | Decide the Meta and retargeting actions | 2026-12-02 |
| `marketing-strategist` | Check the sale lift against strategy | 2026-12-04 |
| `cro-specialist` | Use basket and conversion findings | 2026-12-04 |
