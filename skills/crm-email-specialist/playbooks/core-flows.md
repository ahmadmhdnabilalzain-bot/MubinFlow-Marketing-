# Playbook: core e-commerce flows

**Advice only: not a service we sell.**

Verified: 2026-12-06

Trigger: a store with orders and a list, or a map that lists welcome,
basket, post-purchase, win-back or review flows. Order of build: welcome,
abandoned basket, post-purchase, browse abandonment, review request,
win-back. Timings are [judgment] unless a source is tagged; test them.

Inputs: `lifecycle-map`, store events (checkout started, order paid,
fulfilled, delivered), approved copy, consent state.

## Steps

1. Welcome (trigger: consented sign-up). Three to four emails over 7
   days: now, day 2, day 4, day 7. Email 1 delivers the promise made at
   sign-up (code, guide); 2 tells the brand story and best seller; 3
   answers objections (delivery, freshness, returns); 4 adds the offer.
   Done when a purchaser exits at once. One vendor report (Omnisend,
   27,000+ ecommerce brands, 2025 data, not UAE) gives 2.11 per cent
   welcome conversion [S25]: a sanity check, never a target.
2. Abandoned basket (trigger: checkout started, no order within 1
   hour). Two or three messages: 1 hour, 24 hours, 72 hours; the last may
   carry an incentive. Baymard's average of 50 studies (2006 to 2025,
   not UAE) puts cart abandonment near 70 per cent [S48]; Klaviyo's 2026
   report (110,000+ of its customers, not UAE) gives a 6 per cent click
   rate [S49]. Sanity checks only. Done when exit is tested, no discount in
   message 1.
3. Browse abandonment (trigger: product viewed twice, no basket) for
   known contacts only: one message at 4 to 6 hours. Cap at 1 a week.
4. Post-purchase (trigger: order fulfilled). Day 0 order thanks and what
   to expect; delivery day usage guide; day 7 to 14 cross-sell tied to
   what they bought; replenishment reminder timed to consumption (coffee:
   day 20 to 25 of a 250 g bag). Done when each step reads product from
   the order, not from a generic list.
5. Review request (trigger: delivered plus 7 to 14 days, or after first use).
   One request, one reminder. Send every buyer the same public review link,
   whatever the score; a low score also goes to service. Never gate public
   reviews on a score: platform policies prohibit selective solicitation
   [judgment; confirm in the review platform's policy].
6. Win-back (trigger: no order for 1.5 times the median repurchase gap).
   Three messages over 21 days: reminder of value, a new product or
   offer, last call with a hard deadline. Then suppress or move to
   sunset; see [frequency and sunset](../frameworks/frequency-sunset.md).
7. Cash-on-delivery orders: confirm by WhatsApp (utility, with consent)
   before dispatch; flag undelivered or returned orders and exit them
   from reviews and cross-sell.
8. Run [flow go-live](../checklists/flow-go-live.md) per flow.

## Upgrade flow
For free-to-paid or plan upgrades triggered by usage, use the
[upgrade flow](upgrade-flow.md); do not build it as a basket flow.

## Decision points

- Contribution per order under 40 per cent of revenue (Rimal is 38.8):
  no discount in basket message 1; lead with reminder and reassurance;
  discount only message 3. Contribution method: the measurement pack,
  unit economics file. [judgment]
- Under 10,000 sends a month: skip browse abandonment; the volume cannot
  support learning.
- Subscription customers: separate post-purchase path; exclude from
  win-back until cancellation.
- Flows beat campaigns per recipient: Klaviyo's 2026 page (183,000+ of
  its customers, not UAE) reports 5.3 per cent of sends and 41 per cent of
  email revenue [S50]; a reason to build flows first, never a target.

## Quality gate

Exits tested, no flow overlap, tokens with fallback, bilingual versions
tested, weekly read of revenue per recipient per flow.

## Output

Flow blocks in the `lifecycle-map`; a build sheet per message.

## Failure modes

- Basket flow firing on a customer who bought via another channel:
  match on order, not on session.
- Review request sent to customers whose order was late.
- Discount in every flow: margin falls and customers wait for it.

## Effort

Welcome and basket: three days. Whole core set: two weeks.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
