# One queue for every message: caps, collisions and stale messages

Verified: 2026-12-13

Use when a welcome series, newsletter, cart reminders, order updates
and WhatsApp or SMS all reach the same person and a frequency cap
collides with a flow, or when a delayed message goes out after the
moment has passed. The caps themselves are in
[frequency and sunset](frequency-sunset.md).

## Why each tool's own cap fails

Each flow or campaign tool counts its own sends. A person in a welcome
series, a cart flow and the weekly newsletter receives all three,
because no tool sees the other two. So the cap must live in one place.

## Design: a central queue

1. List every sender (flows, campaigns, platforms, channels) on one
   sheet with its owner, class, channel and the system that sends it.
   Done when no sender is missing; ask sales and the shop team too.
2. Give each message a class and a rank:
   - Transactional (order, delivery, booking, security): exempt from
     the marketing cap; carries no promotion; always sends.
   - Service recovery (late order, failed payment): next.
   - Sales flows (welcome, cart, browse, post-purchase offers).
   - Promotion (newsletter, campaign).
3. Count the cap per person across channels for classes 3 and 4
   only. Start from the pack's caps and set one shared limit per
   week, for example 3 marketing contacts across email and WhatsApp
   [judgment].
4. Decide the winner per collision, in writing. Default: the higher
   class sends, the lower waits or is dropped; within a class, the
   message closer to a purchase wins.
5. Hold rules: a person inside the welcome series gets no newsletter
   until it ends; a person with a live cart flow gets no promotion;
   after an order, exit cart and browse flows at once.
6. Where one tool cannot see another, build the queue in the CRM or
   the customer-data layer, or reduce to one sending tool for
   marketing. If neither is possible, give each tool a share of the
   cap (for example 2 email and 1 WhatsApp) and say the limit is
   approximate [judgment].
7. Priority never overrides consent: a message needs a valid consent
   for its class and channel first
   ([consent](../playbooks/consent-and-preferences.md)).

## The stale-message rule

A queued message is true only for a time. Each template carries a
"valid until" in hours from the trigger, and the sender drops the
message when it is late:
- Cart reminder: valid until the order or 72 hours, whichever is
  first.
- Appointment reminder: valid until 1 hour before the slot.
- Offer or sale message: valid until the offer ends, checked against
  the live offer, not the send date.
- Delivery update: valid until superseded by a later status.
- After an outage or a delay of the queue, do not release the backlog:
  drop anything past its limit, release the rest in order and at a
  paced rate [judgment]. A burst after an outage looks like spam to
  filters and can raise complaints.
- Done when the template sheet shows a "valid until" for every
  template and a test with a delayed trigger drops the message.

## Worked case: Rimal Roastery (fictional)

A new customer joins on Monday: welcome 1 on Monday, 2 on Wednesday,
3 on Friday, and the newsletter on Thursday. Cap 3 a week. The cart
flow fires on Tuesday. Ruling: the cart message (sales, near a
purchase) sends Tuesday; welcome 2 moves to Wednesday as planned; the
Thursday newsletter is held back because the person is still in
the welcome series; welcome 3 on Friday. That is 4 sales messages in a
week, above the cap, so welcome 3 waits for Monday. The order
confirmation sent on Tuesday is exempt.

## Failure modes

- A transactional message carrying a promotion: it is then marketing
  and counts, and may need marketing consent.
- A cap that exempts all flows, so new people get the most mail.
- A backlog released after an outage.
- A promotion sent after an offer has ended.

## Choosing

- One sending platform for all marketing: build the queue there with
  its frequency cap and flow filters. Not a spreadsheet of rules the
  tool cannot enforce.
- Email tool plus a separate WhatsApp provider: a shared cap in the
  CRM (a "marketing contacts this week" property written by both) or a
  fixed share of the cap per tool. Not two independent caps.
- Store with its own email app: list the shop's emails on the sender
  sheet first; they are the usual hidden sender.
- High-volume flash sale: pre-compute the audience and suppress
  anyone inside a live flow. Not a late filter.
- Appointment-based business: reminders are transactional and exempt;
  keep any upsell out of them.

## Traps

- A cap counted per tool and quoted as a per-person cap.
- Stale limits written in the template notes but not enforced by the
  sender.
- A paced backlog released in time order, so the oldest, least true
  message goes first.
- Counting transactional messages in the cap, then starving real
  marketing; or the opposite, letting promotions ride on them.
