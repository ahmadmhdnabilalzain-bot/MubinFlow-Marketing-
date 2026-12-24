# Subscription and repeat-purchase flows

Verified: 2026-12-14. The cancel-flow checks were re-read against the
Chargebee audit guide [S5539] (a vendor, tier X): a forced phone call, a
false finish, a retention offer made mandatory, and a confirmation that
does not update billing are its named patterns, and it ties them to the
US regulator's actions. No UAE primary text on automatic renewal was read;
the government portal's consumer protection page, re-read 2026-12-14
(page dated 2 Sep 2026), names Federal Decree Law 5 of 2023 amending
Law 15 of 2020, the Arabic invoice, no marketing use of consumer data and
the voiding of contract terms that harm the consumer, and says nothing
on automatic renewal or cancel steps [S18102]. Renewal rules are
therefore unread: the compliance lead reviews the flow.

Use when a client sells something re-bought (coffee, supplements, laundry, meal
plans, memberships), when a "subscribe and save" option exists or is wanted, or
when cancellations are high. Customer email and retention journeys are in
[ecommerce retention](../../../ecommerce/retention.md); this file is the
on-site and flow design and its tests.

Decision rule: sell the subscription as flexible and easy to leave; a
flow that is hard to leave wins this month and loses the brand.

Map: product-page offer from "The offer"; checkout from "At checkout";
managing from "Managing it"; cancelling from "Cancel flow"; testing
from "Tests"; choice from "Choosing".

## The offer

1. Show one-time and subscription side by side on the product page, with
   the subscription price and the saving in dirhams.
2. State what happens: how often, when billed, how to skip or stop,
   first delivery date.
3. Default to one-time purchase unless the product is bought on a
   known cycle; a pre-ticked subscription is a dark pattern in this pack
   ([offers and dark patterns](../../frameworks/offers-and-dark-patterns.md)).
4. Frequencies: offer 2 to 3 (every 2, 4, 8 weeks), the middle the
   default [judgment].

## At checkout

1. Show the recurring amount and the date of the next charge before the
   buyer pays, in the same view as the first charge.
2. Consent to recurring payment: a clear statement and its own
   control; ask compliance for the wording and the card-on-file rules
   for UAE payment providers.
3. Test the buy path: cards, wallets and COD behave differently for
   recurring; recurring may be unavailable on COD. State it.
4. After purchase: a confirmation with the schedule, a link to manage,
   a calendar entry if useful.

## Managing it

Account page: skip a delivery, change date, change item, pause, cancel,
update card, each in one or two taps. The client's system reminds before each
charge (message
in the buyer's language; we send none) with a one-tap skip. Every extra step
adds
cancellations that turn into complaints.

## Cancel flow

1. Audit it like a customer: can you find cancel, decline any offer, and
   finish without calling anyone [S5539].
2. A retention offer (pause, skip, discount) may appear once; it must be
   skippable in one tap and never replace the cancel button [S5539].
3. No "call us to cancel" for a person who signed up online [S5539].
4. Terms (minimum term, fee) are shown at sign-up, not first at cancel
   [S5539].
5. UAE consumer-protection rules apply to online sales and automatic
   renewals; ask the compliance lead to review the flow. This pack
   makes no claim of compliance, and the source above is a vendor
   audit guide whose legal text is not used here.
Trap: measuring success as "saved" cancellations; also track
complaints and refunds and the share who return.

## Tests

- Subscription option placement or wording: primary: subscription share
  of orders and revenue per visitor; guardrail: refund and chargeback
  rate.
- Saving as AED versus percentage: primary: take rate.
- Skip-reminder message: primary: involuntary versus voluntary churn.
- Cancel flow change: primary: cancel completion time; guardrail: contacts to
  support. Never test making it harder. Size per [test
  statistics](../../frameworks/test-statistics.md); the real outcome (retention
  at 3 and 6 months) needs a cohort read ([segmentation](segmentation.md)): a
  test that ends in two weeks decides only the sign-up step.

## Choosing

- Subscribe-and-save: fits consumables on a known cycle; not one-off
  purchases.
- Membership: fits a client with benefits worth a fee; a trial must
  show the rate at the end.
- Prepaid bundle: fits clients wary of recurring charges; keeps cash up
  front, with refund terms.
- Reminder-and-rebuy (no subscription): fits low-frequency goods.
Failure modes: pre-ticked recurring; hidden minimum term; bills before
delivery; no skip. First check on high churn: what is the share who
cancel after the first charge, and was the first charge expected?
