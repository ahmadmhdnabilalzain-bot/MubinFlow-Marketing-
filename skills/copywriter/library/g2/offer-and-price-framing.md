# Offer and price framing

Verified: 2026-12-13

Read before any line that shows a price, a saving, an instalment or a
bundle. It teaches how the same price reads in different frames, and
which frame is honest for which brief. The price base, VAT and "from"
rules sit in [paid ads](../../playbooks/paid-ad-copy.md) and
[consumer protection](../../../compliance/consumer-protection.md); this
file chooses the frame, those files police it.

## What a frame does

The same facts, framed differently, shift choices in a predictable
direction [S5700]. Anchoring: a number the reader meets first pulls the
judgement of the next number towards it [S5701]. A frame is allowed
only when every number in it is true and checkable; a frame that works
by hiding a fact is a claim problem, not a style choice.

## The frames

For each: the rule, a starting point, when to depart, the trap.

### 1. Anchor and price

- Rule: show the reference price the buyer will meet anyway, then the
  price. The anchor must be a price the product really sold at, or the
  honest cost of the alternative the buyer names.
- Start: "Was AED 1,200, now AED 960" only when the 1,200 was charged
  for the stated period. Otherwise anchor on the alternative: "A
  technician call-out is AED 290; the annual plan is AED 1,450 for
  every visit."
- Depart when: the product is new (no was-price exists) or the brand
  never discounts. Anchor on the problem's cost, not a fake list.
- Trap: a was-price nobody paid. Check with
  [`scripts/price-base.mjs`](../../scripts/price-base.mjs) that the saving
  is real against the shelf price the customer sees.

### 2. Unit price (per day, per use, per cup)

- Rule: divide a large, regular price by a unit the buyer already
  thinks in, and state the arithmetic.
- Start: AED 1,450 a year is AED 3.97 a day [judgment]; round the
  division only downwards in the buyer's disfavour, never upwards.
- Depart when: the unit is not how the buyer uses it (a gym is not a
  per-visit product for a person who goes once a month).
- Trap: a small daily figure beside a large commitment. Say the
  commitment in the same line: "AED 3.97 a day, billed yearly".

### 3. Instalments

- Rule: lead with the amount the buyer pays now and the number of
  payments; the total and any fee stay in the same line or screen.
- Start: see [instalment copy](../../playbooks/fintech-instalment-copy.md).
- Depart when: the provider charges no fee and the plan is the product
  (a tuition plan); then the instalment can lead.
- Trap: the per-month figure larger than the legal line beside it.

### 4. Bundle

- Rule: price the bundle against the parts bought separately, with
  both totals shown, and name what is left out.
- Start: "Beans, grinder and scale: AED 389. Bought apart: AED 452."
- Depart when: the parts have no single-sale price; then show value as
  what the bundle replaces, not an invented list price.
- Trap: a bundle that includes a part the buyer does not want, priced
  as if they did.

### 5. Tiers (good, better, best)

- Rule: three tiers, the middle one the one you want chosen, each
  differing on one named thing the buyer can feel. Keep to three to
  four options; a long list can lower both purchase and satisfaction
  [S5702], though the effect is not universal [S5711].
- Start: name the tiers by who they suit ("Home", "Family", "Landlord")
  not by metal.
- Depart when: the buyer already knows the exact need (a spare part).
  One option and a price is faster.
- Trap: a decoy tier that nobody could rationally buy. That is a
  design trick on the buyer, not a service; see
  [persuasion](../../frameworks/persuasion-and-manipulation.md).

### 6. Free and the trial

- Rule: "free" is a price. Say what is free, what it costs to keep
  using, and when billing starts.
- Start: "First visit free. After that AED 150 a visit."
- Trap: free with a condition hidden past the fold. The condition goes
  beside the word, in the same line.

### 7. Round and precise prices

- Rule: a precise figure ("AED 1,398") reads as calculated; a round
  one ("AED 1,400") reads as set. Use precise for a computed saving or
  a cost build-up, round for a premium or a pledge [judgment].
- Depart when: the platform or the sector sets the habit (fuel,
  gold). Follow the habit.

### 8. Subtraction frame

- Rule: when a competitor's price is higher, show what the buyer does
  not pay for ("no call-out fee"), not a slur on the competitor.
- Trap: a comparison with no named basis; see
  [comparative claims](../../../compliance/comparative-and-endorsements.md).

## Choosing

Pick the frame by the buyer's first doubt, not by taste.

- Doubt "is it too much?" and the price is large and regular: unit
  price (2) or anchor on the alternative (1). Not tiers.
- Doubt "which one?" and there are several offers: tiers (5), kept to
  three. Not a bundle.
- Doubt "can I afford it now?" and the price is a one-off: instalments
  (3), fee in sight. Not unit price.
- Doubt "am I overpaying?" and the buyer can compare in one tab:
  bundle (4) or subtraction (8) with checkable figures. Not a
  was-price.
- Regulated sector (health, finance, education): the plainest frame
  that the regulator's rules allow, usually price and condition only;
  see [regulated wording](../../frameworks/regulated-wording-by-regulator.md).

Why not the others: an anchor with no real reference misleads; a daily
figure hides a commitment; a decoy exploits rather than helps. Record
the frame you rejected and why in the deliverable (4gx).

## Per-brief starting points

- Rimal Roastery subscription: unit price per cup, commitment stated.
- Daleel annual plan: anchor on the call-out price, then the plan.
- Sahaab programme: price and what is included; no was-price, no
  anchor on treatment results.
- Tharwa retainer: a monthly figure with the scope list; no unit price.

## Worked example

[Offer frames for four clients](g2-offer-frames.md).

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
