# noon ads

Verified: 2026-12-14 on noon's ads support pages. noon changes ad
tools often (its release notes show a change every few months): re-read
the page before a client document. Basics and the break-even sum are in
[marketplace advertising](marketplace-advertising.md).

## Products

- **Product Ads**: cost per click, for individual products. Any
  partner with SKUs listed can run them. Up to 200 products per
  campaign; group by category, subcategory, type and price range. [S40][S26]
- **Brand Ads**: cost per click; only the brand or its authorised
  representative can run them. Prove ownership through "Request Brand
  Access" with a proof-of-ownership file. Formats: standard, video,
  brand carousel. Up to 20 products can be selected, 3 shown at a
  time except in the carousel. English and Arabic logo, brand name and
  headline are asked for. [S42]
- **Display Ads**: static banners, billed per thousand impressions
  (cost per mille), for sellers, distributors and brands active on
  noon. [S40][S44]
- **Managed display and offsite**: managed display needs a minimum
  spend of USD 1,500 in the UAE; offsite solutions cover
  CRM and push, social and above-the-line. [S40]

## Re-read 2026-12-14 [S14457]

Bidding, daily budget, attribution and self-serve pages were read again
and match; the relevance page text is unchanged. The noon fee pages
for FBN did not load; the FBP fee page did and matches the referral
table in marketplace-listings [S16626].

## How a winner is chosen

- Ad rank = bid x relevance score. Relevance is how well your targets
  and your product page match what the shopper wants. [S41]
- The winner pays its own bid: a first-price auction. [S25]
  So raising a bid on a weak page buys a worse place at a higher price.
- Worked case (noon's own table): bid 0.8 with relevance 0.9 scores
  0.72 and beats bid 1.0 with relevance 0.6 at 0.60. [S41]
- Star rating and a faster delivery model raise your chance of
  appearing; out-of-stock SKUs pause the ad. [S47]
- SKUs are banned from advertising for high item defect rate, low
  fulfilment compliance, warehouse compliance issues or listing
  violations; fixing the cause lifts the ban. [S48]

## Bidding and budget

- Three strategies: fixed; Dynamic Up and Down (raises a bid up to 2x
  in high competition, auto targeting only); Dynamic Down Only (lowers
  the bid when competition or conversion likelihood is low, never above
  your maximum, auto targeting on Product Ads only). [S25][S46]
- Recommended bids sit at the 70th percentile of winning bids, with a
  range from the median to the 90th percentile. [S25]
- Rule: if the bid exceeds 5 per cent of the product price, noon
  advises lowering it. [S47] For a AED 62 bag that is AED 3.10.
- The daily budget is an average: a campaign may spend up to twice it
  on a busy day and the month stays near budget x days. [S45]
  A fixed-duration campaign is capped at daily budget x days. [S45]
- Sale Event Optimizer lets a person schedule a temporary rise in
  budget or bids for a named sale, optionally only for campaigns whose
  return on ad spend over 3, 7, 14 or 28 days meets a target; values
  revert when the event ends. [S50] Draft the rule; the client
  releases it (release level, LEDGER 4a).

## Attribution and reading results

- Lookback: Product Ads 7 days, clicks, last click; Brand Ads 14 days,
  clicks, last click; Display Ads 7 days for views and 30 for clicks.
  Attributed revenue can differ from retail revenue because of
  discounts and returns. [S43]
- Indirect attribution credits a different product bought after an ad
  click, so compare on the right column before you cut a campaign. [S43]
- Give Product Ads at least 7 days and Brand Ads at least 14 days
  before judging return on ad spend. [S47]
- Use the Customer Queries report to harvest keywords and negatives;
  phrase match with no more than two words suits the long tail. [S47]
- When a campaign shows "Budget Exhausted", noon suggests starting with
  a 40 per cent rise and adjusting. [S47] Raise only if its return is
  above target.

## Billing and incentives

- Ad spend is billed in weekly statements, Wednesday to Tuesday, for
  marketplace sellers; invalid clicks are deducted as overcharges. [S44]
- Each advertiser has a spend limit that rises as invoices are cleared. [S44]
- The Seller Accelerator Program gives eligible new advertisers
  starter credits (1,000 in local currency) and later cashback. Credits
  are specific to the ad type and expire. Read the live terms. UAE
  credits stay [unverified]; see performance-lead
  frameworks/platform-rep-advice.md. [S49]

## Failure modes

- Bidding up on a page with a low rating or slow delivery.
- Auto targeting left on for months with no negative terms.
- Brand Ads sold to a reseller who lacks brand access.
- A sale event with budgets raised on campaigns below target.

## Advanced methods
1. **Relevance repair before bid.** For a campaign with high impressions
   and low clicks, fix the title, image, rating or delivery model
   first, then re-read ad rank; a stronger page lifts rank without a
   higher bid [S41].
2. **Bid ladder.** Start at the recommended bid (70th percentile),
   test one step down for a week; keep the lower bid if cost of sale
   improves without loss of share [S25][judgment].
3. **Budget recovery rule.** On "Budget Exhausted" raise by 40 per
   cent only if return exceeds target; otherwise fix targeting [S47].
4. **Sale preparation.** Build the event rule two weeks ahead; limit
   it to campaigns that met the return target in the last 14 days.

## Choosing
- Single product, new: product ads, auto targeting with down-only
  dynamic bidding.
- Brand with several products: brand ads (standard or carousel) with
  Request Brand Access completed first.
- Cheap item: lower bid ceiling at 5 per cent of price [S47].
- Seasonal peak: sale event optimizer, with a ceiling on up-and-down
  bidding.

## Traps
- Judging a campaign at day 3; wait 7 days (product) or 14 (brand).
- Letting auto targeting run with no negatives.
- Assuming billing weeks follow calendar weeks; they run Wednesday to
  Tuesday [S44].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S40] [S26]
[S42] [S44] [S14457] [S41] [S25] [S47] [S48] [S46] [S45] [S50] [S43] [S49].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
