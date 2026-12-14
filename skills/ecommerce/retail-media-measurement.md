# Measuring marketplace and retail media

Verified: 2026-12-14 for the platform windows; the rest is practice.
Formal metric definitions live in [measurement](../measurement/SKILL.md);
this file says which number to trust for which decision. Figures in the
worked case are invented for the fictional Rimal Roastery.

## The three returns

1. **Platform return**: sales the platform credits to its ads divided
   by ad spend (return on ad spend); the inverse is advertising cost
   of sale. It uses the platform's own window and counts only
   its own ad touches.
2. **Marketplace total return**: ad spend divided by all sales on that
   marketplace, organic included (total advertising cost of sale).
   It shows whether ads are carrying the channel or feeding it. [judgment]
3. **Blended return**: all revenue across channels divided by all
   media spend (marketing efficiency ratio). It is the check on the
   whole account, and it hides which channel works. [judgment]

Use the platform return to steer bids, the marketplace total to judge a
listing, and the blended return to judge budget between channels.

## Windows differ: never compare raw numbers

- Amazon Attribution (non-Amazon traffic): 14-day, last touch. [S37]
- noon Product Ads: 7 days, clicks only; Brand Ads 14 days, clicks;
  Display 7 days views and 30 days clicks. [S43]
- Amazon's vendor guide, read 2026-12-14 [S16627], says a sale is
  attributed when a shopper who clicks an ad buys the brand's products
  within 14 days. Sponsored ads windows still differ by ad type and
  marketplace and no help page stating each was found; read the
  console's column definitions before comparing. [unverified]
- Rule: before putting two channels side by side, write each window
  and each click or view rule in the report's header.

## Worked case: Rimal Roastery, one month

- Marketplace ad spend AED 8,000; ad-attributed sales AED 28,000;
  total sales on that marketplace AED 70,000.
- Platform return 3.5 (cost of sale 28.6 per cent). Break-even cost of
  sale on the AED 62 bag was at most 34.9 per cent, so it clears. [S3]
- Marketplace total cost of sale: 8,000 / 70,000 = 11.4 per cent.
  Ads drive 40 per cent of sales; the rest is organic.
- Blended: store revenue AED 210,000 plus marketplace sales 70,000 is
  AED 280,000 against media AED 35,000 plus marketplace ads 8,000, or
  6.5. [judgment: it ignores timing and returns]
- Reading: healthy. If marketplace total cost of sale were rising while
  platform return stayed flat, ads would be buying sales that organic
  rank used to give free; check brand terms first.

## Advanced methods
1. **Geo or store holdout.** For retailer media, compare matched
   stores or emirates with and without ads for 4 weeks; the lift is the
   difference in sales per store versus the pre-period [judgment].
2. **Time-split test.** For a marketplace, alternate ad on and off by
   week on matched SKU groups, then average; reduces the effect of
   a single event.
3. **Marketing mix check.** For a client with more than 12 months of
   data, run the pack's mix model on weekly spend and sales to see
   the marketplace ad coefficient; treat small samples as direction
   only ([measurement](../measurement/SKILL.md)).
4. **Report header.** Every report states window, click or view rule,
   currency and VAT basis.

## Choosing
- Daily bid steering: platform return.
- Judging a listing: marketplace total cost of sale.
- Judging the budget split: blended return and a holdout.
- Need proof of incremental sales: the 14-day pause test; not a
  platform's attributed sales.

## Checking that ads add sales

Platform reports credit sales that might have happened anyway.

1. Pick two groups of similar SKUs (same category and price band).
2. Pause ads on one group for 14 days; leave the other running.
3. Compare total sales (not attributed sales) for both groups against
   the 14 days before.
4. Pass line: the paused group's total sales fall by at least a third
   of the attributed sales it had. Smaller drops mean most of that
   spend is paid for sales you already had. [judgment]
5. Record: dates, SKUs, stock, price changes, promotions, result. Mark
   "to measure in the first real job"; no result exists yet.

Stop the test if the SKU is out of stock or a sale starts. Pausing is a
safe stop the agent may make; starting again is the client's
release (release level, LEDGER 4a).

## Rank and ads

- Marketplaces do not publish how ad sales affect organic rank, so
  treat any claimed rank "boost" from ads as [unverified].
- Practical rule: on a new listing, ads buy first sales and reviews;
  judge them by the number of orders and reviews, not return, for the
  first 4 to 6 weeks, then switch to return targets. [judgment]
- Never judge an ad by a listing that has lost the featured offer or
  has under two weeks of stock; see
  [marketplace advertising](marketplace-advertising.md).

## Off-site retail media

- Amazon display ads and DVA+ reach Amazon properties and the open
  internet. [S35][S36] noon offers CRM, push, social and above-the-line
  offsite work through its team. [S40] Precision Media sells both online
  and in-store exposure and plans to link both to transactions. [S52]
- Off-site buys are brand reach until the network shows sales
  matched to exposed shoppers. Ask the five questions in
  [quick commerce and retailer media](quick-commerce-retail-media.md).
- For your own social and search ads that point at Amazon.ae,
  tag every link with Amazon Attribution. [S37] noon has no equivalent
  we could verify; use unique landing links and report them separately.
  [unverified]

## Feeds and catalogue quality

- Marketplace ads use the listing, not a separate feed: noon's
  relevance score reads the product page's title and description. [S41]
  Fix content in the marketplace catalogue before raising bids.
- Keep one set of identifiers (title, brand, GTIN, price) across the
  store feed ([product feeds](product-feeds.md)) and marketplace
  listings. A mismatch gives two product identities and splits reviews.
  [judgment]

## Failure modes

- Reading platform return as profit; ignore returns and fees.
- Comparing a 7-day with a 30-day window.
- Cutting a campaign on direct sales when indirect sales were
  credited elsewhere in the report. [S43]
- Counting marketplace sales in the own store's return.

## Traps
- Pausing during a sale, which contaminates the test.
- Using a window from another network's help page.
- Reading a retailer's bundled "uplift" without a control group.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S37] [S43]
[S3] [S35] [S36] [S40] [S52] [S41].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
