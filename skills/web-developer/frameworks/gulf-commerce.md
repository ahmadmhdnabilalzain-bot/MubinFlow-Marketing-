# UAE payments, shipping and currency

Use when configuring checkout for a UAE store, adding pay later,
cash on delivery or couriers.
Another country's market is outside the agency's scope: pass it to the
account manager. Store strategy sits in the
[ecommerce](../../ecommerce/SKILL.md) pack; this file is the
configuration view.

Verified: 2026-12-06

Checkout in one line: offer cards plus Apple Pay, add pay later (Tabby,
Tamara) on product and cart pages, keep cash on delivery with a
WhatsApp confirmation and a basket cap, and show the final AED price.

## Payment methods the checkout should offer

- **Cards** through a gateway licensed for the UAE. Options confirmed
  on their own pages: Telr (says it is regulated by the UAE Central
  Bank; lists Apple Pay and Samsung Pay) [S89], PayTabs (lists the UAE;
  Apple Pay, Samsung Pay, Tabby, Tamara) [S90], Stripe (UAE listed
  among its supported countries) [S91]. Network International and
  Checkout.com UAE availability were not confirmed. [unverified]
- **Wallets**: Apple Pay is available in the UAE per Apple's country
  list. [S94] Samsung Pay: listed by Telr and PayTabs as a method. [S89]
  [S90]
- **Pay later**: Tabby (regulated by the UAE Central Bank; four
  interest-free payments or monthly plans up to 12) [S92] and Tamara
  (available in the UAE; plugins listed for Shopify and
  WooCommerce; up to four instalments) [S93]. Show the instalment on the
  product page as well as checkout; shoppers decide there. [judgment]
- **Cash on delivery (COD)**: Shopify: manual payment method, orders
  stay unpaid until marked paid; multi-currency manual payments need
  Shopify Payments with international tools. [S80] WooCommerce: enable
  under offline payments, restrict by shipping method; orders remain
  Processing until paid. [S88]

## COD controls

Rimal Roastery has COD at 28% of orders with high returns. Controls:
1. Confirm every COD order by WhatsApp or SMS before dispatch; done when
   the order shows "confirmed".
2. Cap COD at a basket value (for example AED 500) and exclude
   subscription products. [judgment]
3. Add a COD fee only if the client agrees. Whether a fee is allowed
   is an open question for the [compliance](../../compliance/SKILL.md)
   pack; do not add one until it states the position.
4. Prefer prepay incentives (free shipping, a small discount) over
   punishing COD.
5. Track COD rejections by area and product; give the figures to the
   marketing-analyst.

## Tax-inclusive prices

- Shopify: Settings > Taxes and duties; choose to include tax in prices
  and shipping rates; set per market in multi-market stores. [S81]
- WooCommerce: "Prices entered with tax" and "Display prices in the
  shop"; keep entry, shop display and cart or checkout display
  consistent. [S87]
- Check a product page, the cart, checkout and the invoice email show
  the same total. Done when one order is identical in all four.

## Shipping integrations

- Shipa: e-commerce delivery with COD or prepaid and REST APIs. [S95]
- Quiqup: fulfilment and same or next day delivery in Dubai and the
  UAE, with tracking and developer docs. [S96]
- Aramex, SMSA, Emirates Post: could not be confirmed on official
  pages in this research; check each carrier's own plugin or API
  documents live. [unverified]
- Rule: choose the carrier the client already has a contract with;
  integrate by the carrier's plugin or API; do not scrape tracking.
- Show delivery windows by emirate; fresh goods (Rimal Roastery:
  roast to door within five days) need cut-off times in the cart.

## Currency and language

- Price in AED. A second currency is outside the agency's scope: pass
  the request to the account manager. [judgment]
- Shopify Markets covers local-currency pricing and translations; a
  market is a buyer group matched by conditions and markets nest.
  [S82][S17700]
  Whether themes support right-to-left was not confirmed on the pages
  read; test the theme with Arabic. [unverified]
- Shopify Payments lists the United Arab Emirates among supported
  countries per the 2026-12-06 reading; the page showed a bot check on
  2026-12-14 [unverified]; supported currencies were not confirmed.
  [S79][S17707]
- Keep one currency per order; show the currency code on every price
  (AED 138).

## Checks before go-live

1. Test order with each payment method in test mode, then one real
   low-value order refunded.
2. Pay-later widget loads on the product page in Arabic.
3. Order emails and invoices show the AED total (VAT only if the
   client is registered).
4. COD flow sends the confirmation message.
5. Failed payment returns to the cart with items kept.

## Failure modes

- A gateway working in English but failing the 3-D Secure frame in
  Arabic layout: test both.
- Pay-later app injects script that harms LCP: check the
  [performance budget](performance-budget.md).
- Apple Pay button shown on browsers without it: the gateway's own
  button logic handles this; do not hide it by user agent.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- **Gateway**: choose by what the client's account is licensed for and
  which wallets and pay-later options the gateway lists on its own
  page that day, not by habit; a gateway whose UAE availability is not
  confirmed stays marked unverified.
- **Pay later on the product page, or at checkout only**: on the product
  page for baskets where the instalment changes the decision (higher
  ticket); checkout only for low-ticket stores, to avoid clutter.
- **COD on, or prepay only**: COD on for a store whose buyers expect it
  and that can confirm every order by message first; prepay only for
  made-to-order items, subscriptions and any product with a high
  return rate.
- **Tax-inclusive display**: always, for consumer prices.
- **Does not fit**: another country's market; pass it to the
  account-manager.
- **Trap**: a COD fee added before the compliance pack states its
  position.
