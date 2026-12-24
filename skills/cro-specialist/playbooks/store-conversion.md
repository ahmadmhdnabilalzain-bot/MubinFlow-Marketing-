# Playbook: optimise store conversion

Verified: 2026-12-14. Baymard pages re-read that day: product-page
benchmark figures 37%, 67%, 44% and 60% match [S72]; the checkout study
rests on 272 think-aloud sessions plus eye-tracking, benchmarking of more
than 850 checkout steps and nine quantitative studies of 11,777
participants [S7]; the 2024 average checkout is 5.1 steps and 11.3 fields
[S8]; the 70.22% abandonment is an average of 50 studies ranging from 55%
to 84%, and the reason list comes from a survey of US shoppers [S6], so
read it as a checklist of causes, not a UAE rate. The Choosing and traps
sections are the agency's own judgment.

Trigger: an e-commerce client (Rimal Roastery) with weak product-page,
basket or checkout rates. Output: findings and tests in a `cro-audit`.
Effort: 1 to 2 days. Shared store practice is in the
[ecommerce pack](../../ecommerce/SKILL.md); this playbook covers the
conversion view.

## Inputs

`performance-report`, `optimisation-plan`, `qa-report`, Shopify or
store analytics, GA4 e-commerce events, payment mix
including cash on delivery (COD), delivery and returns policy,
reviews, discount history.

## Steps

1. Build the store funnel: sessions, product views, add to basket,
   begin checkout, payment step, purchase; split by device, source,
   new or returning, language. Done when the biggest leak is named.
2. Product page audit. Baymard's benchmark of product pages found
   weaknesses that map to checks: no in-scale images (37% of sites),
   no total order cost near the buy button (67%), return policy not
   shown on the page (44%) while 60% of surveyed shoppers looked for it
   there [S72]. Check: images including scale and use; price with VAT
   and delivery cost or threshold; delivery date promise; stock status
   truth; returns; reviews with count; variants and subscription
   choice clear. Done when each check has pass or fail.
3. Basket audit: total cost visible early; edit without friction;
   free-delivery threshold progress shown; promo code field not
   distracting (hide behind a link where discounts are not public);
   express and wallet options visible.
4. Checkout audit. Baymard: 70.22% average abandonment across 50
   studies; after removing browsers, extra costs 40%, slow delivery
   20%, card distrust 19%, forced account 18%, long checkout 17%,
   errors 17%, returns 13%, total not visible 12%, payment methods 9%
   [S6]. Average checkout is 11.3 fields [S8]. Check: guest checkout as
   the main option (62% of sites do not make it prominent [S62]);
   fields count; address and phone entry for UAE ([uae.md](../uae.md));
   payment methods the customer expects; error handling; mobile
   keyboards and autofill [S18]. Done when the checkout has a
   ranked list of fixes.
5. Payment mix: COD, card, wallets and buy-now-pay-later. COD
   tends to have more failed deliveries and returns (Rimal: 28% of
   orders; 14% of COD orders are refused at the door). Decide with
   the client whether to charge a COD fee, require a deposit, or
   confirm COD orders by WhatsApp before dispatch. Arithmetic: 28%
   COD x 14% refused = about 3.9% of all orders lost at the door; the
   fixture puts the cost at AED 5.45 on every order placed. Measure
   net revenue after refusals and returns, not orders.
6. Subscription and sign-up capture: never block purchase; the
   subscription option shown as a clear choice with the price per
   delivery. Email to the sign-ups is the client's own task; we send
   no campaigns.
7. Tests: shortlist two to three, based on traffic
   ([experiment plan](experiment-plan.md)); fixes ship directly.
8. Platform: Shopify Rollouts can schedule and A/B test whole themes
   and checkout configurations, not single elements [S32]; confirm
   the plan requirement in Shopify's help centre. Use an external tool
   for element tests ([tools](../tools.md)).

## Decision points

- Vendor claims for accelerated checkout lifts (for example, up to 50%
  against guest checkout from Shop Pay) came from a commissioned study
  with no stated sample [S79]; offer wallets as a good practice, not
  a forecast.
- Discounts: raise conversion, lower margin; judge by revenue per
  visitor and contribution; Rimal earns AED 53.59 an order before
  advertising.
- The Baymard checkout study covers 272 usability test sessions across
  many sites [S7]; samples from outside the UAE; check against UAE
  behaviour with the store's own recordings.

## Choosing

- Product page weak, traffic good: price clarity, delivery and returns
  near the buy button, images and reviews.
- Basket abandonment high: total cost up front, guest checkout, payment
  options (see friction and wallets).
- Mobile far below desktop: speed and tap targets before copy.
- Low traffic store: fix defects, no tests; read before and after.
- Cash-on-delivery heavy: refusal handling and confirmation by WhatsApp
  before dispatch.

## More traps

- Optimising add-to-basket while checkout loses the sale.
- Counting placed orders instead of delivered.

## Failure modes

- Cutting checkout fields that the courier needs, causing failed
  deliveries.
- Hiding delivery cost until the last step: a dark pattern, see
  [offers](../frameworks/offers-and-dark-patterns.md).
- Optimising conversion rate while average order falls.

## What to check first when conversion falls

Payment gateway errors; a theme or app update; a delivery promise
change; stock-outs on top sellers; a traffic mix shift to cold social.
