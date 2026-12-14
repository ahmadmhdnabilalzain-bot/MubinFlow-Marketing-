# Marketplace advertising basics

Verified: 2026-12-14. Covers Amazon Ads (Sponsored Products) and noon
ads. Open the platform's own help pages before quoting a setting.
Product detail: [Amazon Ads](amazon-ads.md), [noon ads](noon-ads.md),
[quick commerce and retailer media](quick-commerce-retail-media.md),
[measurement](retail-media-measurement.md).

## How the platforms charge

- **Amazon Sponsored Products**: cost-per-click ads on product listings;
  no monthly or upfront fee; you set a maximum bid, a daily budget and
  keyword or product targeting, or let automatic targeting choose.
  [S24]
- **noon ads**: Product Ads and Brand Ads are cost-per-click in a
  first-price auction: you pay the bid you set when you win. Brand Ads
  are for the brand or its authorised representative. [S25]
  Dynamic bidding comes in two kinds: up and down (up to 2 times in
  high competition, auto targeting only) and down only (never above
  your maximum, from January 2026); fixed bids stay constant. [S25][S46]
  Rank also weighs a relevance score, so a higher bid alone may not
  win. [S41] A product campaign holds at most 200 products; group
  products of one category and price range. [S26]

## Re-read 2026-12-14 [S14457]

noon's bidding page still says first-price auction, dynamic up and down
up to 2x in high competition for auto targeting only, down only to cut
bids in low competition, and a daily recommended bid. Its budget page
says a campaign never spends more than twice the daily budget on one
day (a AED 20 budget cannot pass AED 40) and the month averages the
budget. Attribution page: the lookback window is the maximum days
after an interaction, with 7 days in its example.

## Break-even logic

1. Contribution before ads per unit = price − product cost − referral
   fee − fulfilment − returns allowance.
2. Break-even ad cost of sale = contribution before ads ÷ price.
3. Worked example (Rimal, AED 62 bag, FBA assumed, no returns
   allowance): product cost AED 26.04 (42 per cent), leaving AED 35.96
   before fees; Amazon Grocery referral for items over AED 50 is 11
   per cent, AED 6.82 [S3]; FBA fulfilment starts at AED 7.5 [S3]. Left
   AED 21.64, so break-even ad cost of sale is at most 34.9 per cent
   (real fulfilment fees are higher, so it is lower).
4. Set the target ad cost of sale 5 to 10 points below break-even while
   launching for rank, then at or below break-even when profit-led.
   [judgment]

## Campaign plan

1. **Launch** (weeks 1 to 4): automatic targeting plus a manual
   campaign on 10 to 20 exact keywords you would pay for; modest daily
   budgets; goal: data and first sales.
2. **Harvest** (week 5 on): move converting search terms into exact
   match; add non-converting terms as negatives; raise bids where cost
   of sale is under target.
3. **Defend**: bid on your own brand name; competitors will.
4. **Review** weekly: spend, sales, cost of sale, conversion, share of
   voice. Done when each campaign has a target, a budget and an owner.

## Decision rules

- Do not raise ad spend on a listing that has lost the featured offer,
  has stock under two weeks or has a rating under about 4.0. [judgment]
- Stop spend on products with 20 clicks and no sale after checking
  price and content. The agent may stop it as a safe stop; starting
  again is the client's release (release level, LEDGER 4a). [judgment]
- noon dynamic up-and-down bidding doubles the bid in busy periods:
  set a ceiling so a sale peak does not blow the budget. [S25]

## Failure modes

- Attributing marketplace sales to the own store's ad accounts.
- Brand terms bid so high they cannibalise free sales.
- Budget exhausted by midday, missing evening buying in Ramadan
  ([seasonal playbooks](seasonal-playbooks.md)).
- Ads running into stock-outs.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Break-even by SKU.** Build the table for the top 20 SKUs; set
   each campaign's target from its own break-even, not an account
   average.
2. **Search-term harvest cadence.** Weekly: move terms with 2 or more
   sales to exact, add terms with 15 or more clicks and no sale as
   negatives [judgment].
3. **Rank defence.** Track organic rank of the top 10 keywords; raise
   bids on a keyword only when its rank falls after a price or stock
   issue is ruled out.
4. **Budget pacing.** Because noon may spend up to twice the daily
   budget, set the monthly cap as budget x days and review mid-month
   [S14457].

## Choosing
- Launching a new listing: automatic plus 10 to 20 exact keywords;
  not a broad manual spread.
- Mature best-seller: defend brand terms and harvest; reduce
  automatic spend.
- Brand with registry and 3 or more products: brand ads; otherwise
  product ads only.
- Peak sale: Sale Event Optimizer on noon, approved by the client;
  not manual daily budget edits.

## Traps
- Reading the attributed revenue as incremental; compare to organic
  trend.
- Ignoring the relevance score; noon ranks bid x relevance.
- Leaving automatic campaigns on after stock-outs.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S24] [S25]
[S46] [S41] [S26] [S14457] [S3].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
