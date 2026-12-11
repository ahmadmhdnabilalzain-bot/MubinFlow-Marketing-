# Worked example: Layali White Friday, 11:00 split

Client: Layali (fictional fashion shop). Figures invented. Note at
12:00 GST, comparing 11:00 to 12:00 with the same hour on the
previous Friday run-rate.

## Anchor
| Hour | Orders | Average order | Revenue | Code share |
|---|---|---|---|---|
| Before | 205 | AED 312 | AED 63,960 | 38% (78 orders) |
| Now | 214 | AED 236 | AED 50,504 | 61% (131 orders) |
Orders up 4%: demand held. Revenue per hour down 21%, about AED
13,500 an hour.

## Sources
| Source | Before | After | Change |
|---|---|---|---|
| Shop orders | 205 | 214 | +4% |
| GA4 purchases | 200 | 90 | -55% |
| Google Ads conversions | 160 | 70 | -56% |
| Meta purchases | 190 | 330 | +74% |
Clicks flat; sessions per click 0.80 to 0.52. Sessions lost with
flat clicks and flat orders is measurement loss, not demand: a
consent banner version live from 10:45 or a tag publish at 10:40.
Test: split by browser, and compare with a source that needs no
consent, the shop's own order log.
Meta 330 against 214 total orders is impossible: duplicate events
after the tag change. Check the event ID and the deduplication rate
in Events Manager.

## The real loss
Average order fell from AED 312 to AED 236 and the discount-code
share rose from 38% to 61%. A coupon-site listing of one code is the
likely cause. That is the business issue: the merchandising owner
caps the code. Margin impact needs the code's depth: not known, asked
of the merchandising owner.

## Repairs and decisions
| Fix | Owner | Time |
|---|---|---|
| Revert or correct the consent version | client's authorised user | 12:30 |
| Check the tag publish at 10:40 | client's authorised user | 12:30 |
| Event ID on browser and server events | tag owner | 14:00 |
| Cap the code | merchandising owner | 12:15 |
Google budget is not paused and 40% is not moved: the channel owner
decides on order-based figures. Next check 17:00, then hourly.
