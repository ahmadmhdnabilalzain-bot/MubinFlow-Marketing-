# Payments for UAE merchants

Verified: 2026-12-06. Fees and availability are quoted by providers on
request; get the client's own rate card before modelling.

## The menu

- **Cards and wallets**: Visa and Mastercard are the base. Apple Pay
  and Google Pay lift mobile conversion by removing form entry
  ([checkout](checkout.md)). [judgment]
- **Shopify Payments** is available for UAE merchants with card rates
  from 2.9 per cent plus AED 1 on Basic, 2.8 on Grow, 2.7 on Advanced
  and 2.5 on Plus. [S1][S2]
- **Local and regional gateways**: no gateway is named or rated here
  because settlement time, 3-D Secure handling and plugin support were
  not confirmed on each provider's own page. Shortlist from the client's
  bank and platform app store, then ask each provider in writing for
  settlement days, 3-D Secure rate, refund tooling and plugin support.
  [judgment]
- **Pay later**: Tabby offers four interest-free payments or up to 12
  months and pays the merchant upfront; the provider reports +33 per
  cent basket size and +18 per cent conversion (its own claims, not an
  audit). [S4] Tamara offers up to 24 payments and pays the merchant in
  full upfront. [S19]
- **Cash on delivery (COD)**: see below.

## Pay later: use and limits

The test library for pay-later and wallet widgets is in cro-specialist
frameworks/wallet-and-bnpl-tests.md.

1. Show the instalment price on product pages and in the cart, not only
   at checkout; that is where the decision forms. [judgment]
2. Merchant fees are higher than cards; model the net margin on a
   typical order before promoting it ([unit economics](unit-economics.md)).
3. Eligibility is decided by the provider per shopper and basket, so a
   shopper may not see the option; keep a card path always open. [S19]
4. Do not mix pay later with deep discounting on low-margin lines: a
   discount, the fee and a return can erase the order. [judgment]

## Cash on delivery: the true cost

- A logistics vendor's own blog claims COD is about 30 per cent of UAE
  orders in 2026 and return-to-origin near 20 per cent against 6 to 8
  per cent for prepaid; these are a vendor's claims with no stated
  definitions, so use the client's data instead. [S23]
- Rimal Roastery (fictional): 28 per cent of orders are COD and 14 per
  cent of those are refused at the door.
- Cost of one refused order = outbound shipping + return shipping +
  packaging + handling + the ad cost already spent + stock risk.
  For perishables such as roasted coffee the stock is lost.
- Worked case: 1,000 orders a month at AED 138 gives 280 COD orders and
  about 39 refusals. Costs per the fixture file: AED 28 delivery each
  way, AED 10 handling, AED 15 of wasted ad spend and AED 57.96 of lost
  coffee. A refusal costs AED 138.96, so refusals cost about AED 5,450
  a month (39.2 refusals).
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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
