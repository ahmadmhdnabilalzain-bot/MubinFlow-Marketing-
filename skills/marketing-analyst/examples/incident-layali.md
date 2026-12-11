# Worked example: Fanar Footwear flash sale, 14:00 split

Client: Fanar Footwear (fictional online shoe shop). Figures
invented. Note at 15:30 GST, comparing 14:00 to 15:00 with the hour
before. Hourly averages; spend AED 9,000 an hour.

## 1. Anchor on the source of record
Method: the shop's own order log is the anchor; every other source
is read against it.
| Hour | Orders | Average order | Revenue |
|---|---|---|---|
| Before | 150 | AED 281 | AED 42,150 |
| Now | 96 | AED 281 | AED 26,976 |
Orders down 36%, average order unchanged: AED 15,174 an hour lost.

## 2. Classify each source
Method: sources that fall together with the order log are reading a
real change; a source that moves alone is a tool fault.
| Source | Before | After | Change |
|---|---|---|---|
| Shop orders | 150 | 96 | -36% |
| GA4 purchases | 146 | 92 | -37% |
| Google Ads conversions | 118 | 74 | -37% |
| Meta purchases | 140 | 138 | -1% |
Clicks flat (3,000 to 3,020), sessions flat (2,400 to 2,380), cart
starts flat. Three sources fall with the orders: measurement is
sound and demand reached the cart. Meta holds because its server
events fire on the cart or the order request, not on payment
success: it is the source that is wrong this hour, not the others.

## 3. Find the step where people leave
Method: walk the funnel until the rate changes. Cart to payment page
held at 58%; payment page to paid fell from 50% to 32%. The change
log shows a gateway SDK update at 13:20; the gateway log shows 3-D
Secure time-outs up from 4% to 38% of card attempts. This is a
checkout fault, not a demand or tracking fault.

## 4. Repairs and decisions
| Fix | Owner | Time |
|---|---|---|
| Roll back or patch the SDK | client's authorised user, gateway | 16:00 |
| Add a non-card method banner on the cart | merchandising owner | 15:45 |
| Meta event fires on paid status | tag owner | next day |
Ads keep running or pause: the channel owner decides, with this
cost in view (about AED 9,000 an hour sent to a failing checkout).
No budget is moved between channels on a checkout fault. Next
check 16:15, then every 30 minutes until orders recover to 140 an
hour.
