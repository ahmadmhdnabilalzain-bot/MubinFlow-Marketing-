# Payments for UAE merchants

Verified: 2026-12-06. Fees and availability are quoted by providers on
request; get the client's own rate card before modelling.

## The menu

- **Cards and wallets**: Visa and Mastercard are the base. Apple Pay
  and Google Pay lift mobile conversion by removing form entry
  ([checkout](checkout.md)). [judgment]
- **Shopify Payments** is available for UAE merchants with card rates
  from 2.9 per cent plus AED 1 on Basic. [S1][S2]
- **Local and regional gateways** (for example Network International,
  Checkout.com, PayTabs, Telr, Amazon Payment Services, Stripe): all
  are acquirer-backed; compare settlement time, 3-D Secure handling,
  refund tooling and plugin support. [judgment] Verify each provider's
  current merchant terms on its own page; none are quoted here.
- **Pay later**: Tabby offers four interest-free payments or up to 12
  months and pays the merchant upfront; the provider reports +33 per
  cent basket size and +18 per cent conversion (its own claims, not an
  audit). [S4] Tamara offers up to 24 payments and pays the merchant in
  full upfront. [S19]
- **Cash on delivery (COD)**: see below.

## Pay later: use and limits

1. Show the instalment price on product pages and in the cart, not only
   at checkout; that is where the decision forms. [judgment]
2. Merchant fees are higher than cards; model the net margin on a
   typical order before promoting it ([unit economics](unit-economics.md)).
3. Eligibility is decided by the provider per shopper and basket, so a
   shopper may not see the option; keep a card path always open. [S19]
4. Do not mix pay later with deep discounting on low-margin lines: a
   discount, the fee and a return can erase the order. [judgment]

## Cash on delivery: the true cost

- One logistics vendor reports COD at about 30 per cent of UAE orders
  in 2026 and return-to-origin near 20 per cent against 6 to 8 per
  cent for prepaid (vendor figures, definitions unstated). [S23]
- Rimal Roastery (fictional): 28 per cent of orders are COD and 14 per
  cent of those are refused at the door.
- Cost of one refused order = outbound shipping + return shipping +
  packaging + handling + the ad cost already spent + stock risk.
  For perishables such as roasted coffee the stock is lost.
- Worked case: 1,000 orders a month at AED 138 gives 280 COD orders and
  about 39 refusals. At AED 28 shipping each way plus AED 10 handling
  and AED 15 of wasted ad spend (assumed costs), a refusal costs about
  AED 81, so refusals cost about AED 3,160 a month before lost coffee.
- Levers, in order: confirm COD orders by WhatsApp before dispatch;
  add a small COD fee or a prepaid discount; limit COD by basket value
  or new customers; require phone verification; move to pay later or
  card on delivery. [judgment]
- When removing COD is wrong: a segment with low card penetration that
  you cannot reach otherwise. Test with a prepaid incentive first.

## Failure modes

- Payment errors hidden in analytics: track failed-payment rate by
  method; above about 3 per cent of attempts, investigate 3-D Secure
  and issuer declines. [judgment]
- Settlement lag: confirm payout days before planning cash flow.

Guidance for marketers, not legal advice; confirm with the regulator
or counsel before acting.
