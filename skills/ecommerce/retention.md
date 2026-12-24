# Retention for stores

Verified: 2026-12-14.

Advice only: not a service we sell. Email and WhatsApp
flows are the client's own task; never offer them.

Flows (welcome, post-purchase, win-back) are built in the CRM role
pack. This file sets the commercial case and the numbers to aim at.

App retention and uninstall diagnosis is in app-marketing
retention-uninstalls.md.

## Know the baseline

- Rimal Roastery: 34 per cent of customers reorder within 90 days;
  subscriptions are 18 per cent of AED 210,000 monthly revenue
  (about AED 37,800).
- Compute repeat rate by first-order cohort and by product; the first
  product bought predicts who returns. Definitions:
  [measurement](../measurement/SKILL.md).

## Levers in order of effort

1. **Replenishment reminder**: time it to product life (a 250 g bag of
   coffee lasts about 14 to 21 days for one drinker) and send at
   about 70 per cent of that. [judgment]
2. **Subscriptions**: offer after the second order, with a saving of
   5 to 10 per cent, skip and pause buttons and a cancel path that is
   easy to find. [judgment] A cancel path hidden or slow draws
   complaints and chargebacks. Use the subscription app or feature of
   the store platform and confirm it supports local gateways and
   Arabic before choosing; no tool is rated here. [unverified]
3. **Loyalty**: points or tiers only when order frequency is naturally
   high; otherwise a repeat-purchase coupon is cheaper. [judgment]
4. **Post-purchase content**: brew guides, usage tips.
5. **Referral**: give both sides a credit; cap both sides together at 60
   per cent of first-order contribution
   ([referral](referral-and-affiliate.md)).

## The arithmetic

- Value of one more repeat order = contribution per order minus the
  cost to trigger it. At AED 138 it is AED 53.59 before the message
  cost.
- Raising 90-day repeat from 34 to 40 per cent on 1,500 new customers a
  month adds 90 orders, about AED 4,823 of contribution a month, for
  messages costed at R_msg, the per-message rate read from the rate
  card on the day (see [customer service](customer-service.md)). [S13]
- Churn case (Rimal, AED 138 average subscription order, assumed):
  AED 37,800 a month is about 274 active subscribers. At 10 per cent
  monthly churn, 27 leave a month: AED 3,780 of revenue and AED 1,468
  of contribution (3,780 x 0.3883), so 27 new subscribers a month only
  hold the base. At 6 per cent churn 16 leave. Cutting churn by 4
  points saves about 11 subscribers, worth about AED 1,510 of revenue
  and AED 587 of contribution a month, repeating each month.
- Subscription test: monthly churn above 10 per cent on a monthly
  plan means the offer or the product fit is wrong. [judgment]

## Advanced methods
1. **Replenishment curve.** From order data compute the median days
   between first and second order per product; send the reminder at
   about 70 per cent of that median [judgment].
2. **Cohort retention table.** Rows are first-order months, columns
   are months since; read the diagonal for seasonality.
3. **Subscription save flow.** On cancel offer skip, pause, a smaller
   size or a swap before a discount; measure each save [judgment].
4. **Holdout.** Keep 10 per cent of eligible customers out of each
   flow for four weeks and compare repeat orders.

## Choosing
- Consumable with a predictable cycle (coffee, skincare): replenishment
  reminders and subscription. Not a points scheme.
- Fashion or gifts: win-back by season and wishlist triggers.
- High-ticket durable: after-sales content and referral; not
  reminders.
- Tiny list, under 500 customers: advise the client's own staff to
  write personally by WhatsApp, with consent, before buying a tool.

## When the standard move is wrong

- Do not push subscriptions on products with irregular use (brewing
  gear); sell accessories to subscribers instead.
- A discount to a shopper who would have reordered anyway is a cost,
  not retention: hold out a control group of 10 per cent. [judgment]

## Failure modes

- Messaging without consent. See [compliance](../compliance/SKILL.md).
- Counting subscription revenue as new revenue in the monthly report.
- Skipped shipments that go unnoticed and then churn.

## Checks

- A cohort table exists and is read monthly.
- Every flow has a holdout and a margin per recipient.
- Done when repeat rate and subscription churn are reported by cohort.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps
- Counting a subscription's first order as repeat.
- Reminders sent before the product is used up.
- Cancel flows that hide the button; chargebacks follow.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S13].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
