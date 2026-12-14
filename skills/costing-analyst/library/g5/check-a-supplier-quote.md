# Playbook: check a supplier or licence quote

Verified: 2026-12-13

## When to use, and when not

Use for each third-party quote before it enters a sheet. Do not
use for the agency's own API rates: that is the
[rate card](../../playbooks/refresh-rate-card.md).

## Steps

1. Who is the supplier and are they the rights holder or a
   reseller? A reseller's price is a quote, not a fee schedule.
2. What does it cover: media, territory, term, exclusivity, tier?
3. What is excluded: fringes, handling, VAT, production, renewal?
4. Dated, valid for how long, in which currency? Convert USD at
   3.6725 ([currency](../../frameworks/currency-and-rounding.md)).
5. Compare with the nearest second quote; a gap above 25% is
   queried [judgment].
6. Record: supplier, figure, scope, date, lapse date, who holds
   the release or licence.
7. Mark `[unverified]` any figure without a supplier quote.

## Quality gate

A reader can see what is bought, for how long, where, and when
the quote lapses, without opening the email.

## Choosing
- A rights holder's own schedule: take it as the fee. A reseller's
  price: a quote, compared with a second one (a gap over 25% is
  queried) [judgment].
- One quote only: record it and tag the gap `[unverified]`; do not
  average with a rate from another market.
- Near alternative, a figure from memory or an old file: not a
  quote; the line stays unpriced until one is obtained.
