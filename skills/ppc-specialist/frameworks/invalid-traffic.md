# Invalid clicks and lead spam

Verified: 2026-12-06

Use when clicks look fake, form fills are junk, or conversion cost
looks too good to be true.

## What platforms do

- Google removes invalid traffic found before billing; later finds
  become credits shown as "Invalid activity" adjustments, not cash
  refunds, and do not change campaign data [S22].
- You can ask Google to investigate activity from the last 60 days
  through its Click Quality form; it takes several business days
  [S22].
- Invalid traffic includes bots, accidental clicks, clickjacking and ad
  stacking [unverified]. Display and programmatic carry the highest risk;
  for the supply chain, check `ads.txt` and `sellers.json` entries
  [unverified].

## Detecting fake clicks

1. Click-to-session gap: clicks far above landing-page sessions.
2. Many clicks, one-second sessions, zero scroll.
3. Spikes at odd hours, one placement or one IP range.
4. Display placements named like random app or game titles.
Done when you have a table of placements with spend, sessions and
bounce rate, and a list to exclude.

## Detecting lead spam

1. Same phone number or email pattern repeated; disposable domains.
2. Names such as keyboard noise; a message in the wrong language.
3. Leads that never answer: contact rate under 30% within 24 hours
   [judgment].
4. High volume and low cost per lead with no bookings.

## Controls

1. Add a hidden honeypot field and a minimum fill time on forms
   (CRO or web developer builds it).
2. Require a verified phone (one-time code) for high-value offers.
3. Mark a lead as junk in the CRM and import junk and booked outcomes
   back so the algorithm stops seeking them
   ([signals](conversion-signals.md)).
4. Exclude placements; switch off partner networks and Display
   expansion on Search campaigns when spam traffic comes from them.
5. Instant forms: use higher-intent form types with a review step
   rather than one-tap forms [judgment].
6. For scale attacks on the account (competitor clicking), ask for
   the platform investigation; do not accuse a named rival.

## When to stop spend

- Pause the segment, not the account, when over 40% of leads from it
  are junk across 50 leads [judgment].
- Report the junk rate and the credit requested in the next
  [paid report](../templates/paid-report.md).

## Failure modes

- Reacting to a few bad clicks and starving a good campaign.
- Treating low-quality leads as a platform fault when the offer
  attracts them (free consultation, giveaway).
