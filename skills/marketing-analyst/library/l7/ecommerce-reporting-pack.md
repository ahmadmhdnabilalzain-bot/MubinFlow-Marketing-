# Ecommerce reporting pack

Use for a monthly report for an online shop in the UAE. Method for order
value is in [basket analysis](../g7/basket-analysis.md); channel-level
cost is in the `ecommerce` and `measurement` packs (named, not linked).

Decision rule: lead the report with contribution after ad spend, and
show revenue only beside it; every revenue number states gross or net
of returns, with or without VAT, and in AED.

## The pack (one page of tiles, one of cuts)
1. Orders, revenue (net of returns and cancellations), AOV (median and
   mean), conversion rate, new against returning share.
2. Contribution: net revenue less product cost, delivery, payment
   fees, returns and ad spend; ROAS next to it, never alone.
3. Funnel: sessions, product views, add to cart, checkout, purchase,
   using GA4 ecommerce events [S9617].
4. Cash on delivery: share of orders, refusal and return rate;
   reported separately from card orders `[judgment]`.
5. Cuts: channel, emirate, new or returning, category, device.
6. Reconciliation: GA4 purchases against the store's orders; state the
   gap in percent and the cause list
   ([reconcile](../../frameworks/platform-vs-analytics.md)).
7. Calendar: sale peaks (Ramadan, White Friday, Dubai Shopping
   Festival) marked, and the comparison made to the same event last
   year.
8. Notes: data period, currency, VAT basis, what changed.

## Method
- VAT: state whether prices include the UAE VAT rate the client uses;
  confirm the rate from the Federal Tax Authority on the day.
- Currency: orders in AED; any other currency converted at the day's
  rate and labelled.
- Arabic version: follow [Arabic reporting](../g7/arabic-reporting.md).

## Traps
- ROAS on gross revenue before returns.
- Comparing a sale month with an ordinary month.
- Mixing platform-reported conversions with store orders.
- Small emirates with a handful of orders shown as a trend.

## Choosing
- Contribution-led pack: fits shops with known margins; if margins are
  not shared, use revenue and say contribution is unknown.
- Revenue-led pack: fits a launch month with no cost data; does not
  fit budget decisions.
- Marketplace sellers: fit the retail-media pack in the `ecommerce`
  pack instead, where the platform owns the order data.

Not run here: no shop data. The GA4 ecommerce page lists view_item,
add_to_cart, begin_checkout, purchase and refund (read 2026-12-24)
[S9617].

Sources: [S9617], [S9601].
