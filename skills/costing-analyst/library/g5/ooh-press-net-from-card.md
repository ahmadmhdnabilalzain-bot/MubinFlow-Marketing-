# Out-of-home, press and audio: net from the rate card

> Advice only: we sell no outdoor, press or audio buying (4vi).

Verified: 2026-12-13

Rates and the UAE market are in the [media rates](
../../frameworks/media-rates.md) file; ad spend is the client's.
This file reads a card and finds what the client pays.

## When to use, and when not

Use when a client or a media owner shows a rate card and asks
what the buy will cost. Do not use to plan reach: that is the
media-rates file.

## Gross, net and commission

Traditional media quote gross; the agency keeps a commission and
pays the owner the net. A 15% commission is 15% of gross, so gross
= net x 1.1765, not net x 1.15 [S6005]. Check: net 8,500 gives
gross 10,000. The agency's commission applies only where an
agency is appointed; a direct client may be quoted the net.

## Rules: rule, start, depart, trap

1. **Card-to-net rule.** Net = gross x (1 - commission). Start:
   ask whether the card is gross or net before any sum. Trap: a
   card read as net when it is gross.
2. **Discount rule.** Volume and package discounts come off the
   card before commission; write them in order.
3. **Production rule.** Printing and posting of an OOH face are
   usually separate from the space [unverified].
4. **Permit rule.** Outdoor permits and approvals are Compliance's
   ([outdoor permits](../../../compliance/outdoor-and-site-permits.md)).
5. **Validity rule.** A card has a date and an expiry; ask for
   the plan in writing.
6. **Fee rule.** The agency fee on a buy is a line, never inside
   the client's net media.

Run here: `grossFromNet` in `budget-check.mjs` computes gross with
15% of gross; its test shows 8,500 net gives 10,000.

## Choosing

- **Buy through the agency at card minus commission**: fits a
  client without a media account; why not direct: the client
  loses the negotiation.
- **Buy direct at net**: fits a client with an owner relationship.
- **Package from the owner**: fits several sites; why not single
  faces: the mix may not match the audience.

## Quality gate

Gross, discount, commission, net, production, permit and fee
lines are separate; the card date and expiry are written.
