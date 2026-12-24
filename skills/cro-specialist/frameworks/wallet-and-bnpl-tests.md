# Test library: wallets and buy-now-pay-later

Verified: 2026-12-10.

Use it when a store's payment step or product page is the suspected
leak, or when a client is deciding whether to add or promote Apple
Pay, Google Pay, Tabby or Tamara. Store, fee and provider facts are
the ecommerce pack's payments file; this file holds the tests. Run
only on a store with the traffic to read them (see
[test statistics](test-statistics.md)); otherwise use the
[low-traffic playbook](../playbooks/low-traffic-pages.md).

## What providers claim, and how to treat it

- Tabby's merchant page says +18 per cent conversion and +33 per cent
  basket size [S92]; Tamara's says +30 per cent conversion and +41 per
  cent order value [S93]. Both are the provider's own claims with no
  method shown: use them only as the reason to test, never as the
  forecast [judgment].
- Shoppers are approved per basket by the provider, so some never see
  the option; always keep a card path (ecommerce payments file).

## Pre-checks (all must pass before any test)

1. Counting: payment method is recorded on the purchase event, so
   revenue splits by method ([conversion counting](conversion-counting.md)).
2. Margin: the net margin on a typical order after the provider fee
   is positive (ecommerce unit-economics file). If not, stop.
3. Messaging claims are the provider's current text; the client's
   own wording follows the compliance pack's consumer protection
   file.

## The tests

Each: hypothesis, change, primary metric, guardrail, sample rule.
Primary metric is purchases per session from the exposed visitors;
guardrails are average order value, refund rate and contribution per
session, because a conversion gain with a lower order value can still
lose money.

1. Instalment message on the product page.
   Change: Tabby or Tamara widget under the price, against none.
   Placement per the providers: near the price or add-to-cart button
   [S91][S93]. Re-initialise the widget when the price changes with
   a variant or quantity [S91]. Metric: purchases per session; read
   add-to-basket rate beside it.
   Watch: layout shift from a late-loading widget
   ([page speed](page-speed-and-mobile.md)).
2. Instalment message in the cart.
   Change: widget below the cart total [S91]. Metric: purchases per
   session; read begin-checkout rate beside it. Run after test 1, not
   with it, on the same traffic.
3. Instalment as the headline price.
   Change: "4 payments of AED 125" as primary text against full price
   primary. Highest risk of a misleading-price finding: check the
   consumer protection file and get the client's yes first. Do not test on
   low-ticket items where the figure is trivial.
4. Express wallet on the product or cart page.
   Change: Apple Pay or Google Pay button above the normal checkout.
   Apple's rules: make Apple Pay the primary option where available,
   do not hide the button or make it look unavailable, show it only
   on devices that support it, and use its buttons only to start
   payment [S94]. Metric: checkout start to purchase on mobile.
   Segment by device: Safari and iPhone against Android.
5. Wallet order on the payment step.
   Change: wallet first and pre-selected against cards first
   [S94]. Metric: payment-step completion; guardrail: failed
   payments.
6. Payment method names for Arabic readers.
   Change: Arabic labels and right-to-left alignment of the payment
   list against the English labels. Evidence grade C
   ([Arabic evidence](arabic-rtl-evidence.md)); run only with enough
   Arabic sessions.
7. Cash on delivery position.
   Change: COD last and labelled with its fee, against first. Metric:
   share of COD and refused-order cost, using the client's refusal
   rate, not a vendor's. Guardrail: total orders.

## Reading the result

- Check the result by method: a total uplift driven by one method
  that carries a fee is read on contribution, not revenue.
- Pay-later orders can raise returns; compare refund and return rates
  after 30 days, not only conversion.
- A positive test on mobile does not extend to desktop; roll out per
  device ([roll-out](../playbooks/rollout-and-learning.md)).

## Provider references, read 2026-12-14

- Tabby describes itself as a buy-now-pay-later provider operating in the
  UAE, with online, in-store and pay-next-month products [S15724]. Open
  its docs for the current widget and approval rules on the day of the
  test; none are claimed here.
- Google Pay: use the official button, the exact name, show it as a
  primary method and offer guest checkout; the integration must pass
  Google's checklist before production [S15723]. Apple's Apple Pay on the
  web page refused automated reads, so no Apple setting is claimed.
- Neither provider's conversion claims are method-backed; the test above
  is the evidence.

## Choosing

- Basket values high and the provider's customers are the store's: BNPL
  message on product and cart first; keep a card path. Does not fit: a
  low-ticket shop where the fee exceeds contribution.
- Mobile-heavy shop on iPhone and Android: wallet button as a primary
  option at the cart and the payment step; guest checkout on.
- Margin thin: test only the message, not a fee-bearing method promoted
  everywhere.
- Few orders a month: no split test; switch on for one month and read
  basket value and refusal against the month before, labelled as such.

## More traps

- A widget that loads late and shifts the layout.
- Showing "pay in 4" at a price the provider will not approve.
- Counting a wallet purchase as a new customer when the buyer is a
  returning one using another method.

## Failure modes

- Widget shows a price that disagrees with the variant selected.
- Test run during Ramadan or a sale and read as normal.
- Apple Pay button shown on browsers that cannot use it [S94].
- Counting a provider's redirect return as a lost session.

Result for any live test: to measure in the first real job.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
