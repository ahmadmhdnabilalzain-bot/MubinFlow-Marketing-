# Audiences: custom, lookalike, retargeting, exclusions

Verified: 2026-12-06

Use when choosing who sees an ad. Platform names and limits change;
the sizes and windows below were read today.

## Building blocks

- Meta custom audiences come from your website pixel, app, catalogue,
  customer list, offline activity, and Meta sources (video, lead form,
  Page, Instagram). Maximum 500 custom audiences per ad account
  [S10].
- Meta lookalikes need a source of at least 100 people; Meta generally
  recommends 1,000 to 5,000; the source people are excluded; some
  financial, employment and housing ads cannot use them
  [S9].
- LinkedIn needs at least 300 members to run an ad set and suggests
  50,000 or more for results; contact lists need 300 rows and 300
  matches; lookalikes were discontinued in February 2024
  [S59][S60][S63].
- LinkedIn predictive audiences need a source of 300 or more members
  [S64].
- TikTok custom audiences need at least 1,000 matched users [S81].
- Google customer-list audiences feed Performance Max new-customer
  goals and Demand Gen; sensitive categories cannot use
  advertiser-curated audiences [S58].

## Decision rules

1. Prospecting: start broad (Advantage+ audience on Meta, no narrow
   interests) when conversion tracking is sound; add signals (customer
   lists, site visitors) as hints, not walls [judgment].
2. Narrow audiences earn their place only when the buyer is rare
   (B2B titles, a single suburb, a niche hobby) or when policy limits
   targeting.
3. Retargeting windows [judgment]:
   - Cart or booking abandoners: 7 days, high bid.
   - Product or service page viewers: 14 or 30 days, by sales cycle.
   - All visitors and video viewers: 60 to 90 days, cheap frequency
     (a long B2B cycle may use 90).
   - Beyond 90 days: treat as prospecting.
4. Exclusions: always exclude converters from acquisition campaigns
   (booked patients, purchasers in the last 30 days), employees where
   a list exists, and existing customers from new-customer goals.
5. Lookalike size: smallest percentage that still delivers 50 results
   a week ([bidding](bidding.md)); widen when learning is limited [S3].
6. Keep audience overlap low: two ad sets targeting the same people
   bid against each other and cause learning limited [S3].

## Planned test: Advantage+ audience against manual

Meta says Advantage+ audience can lower cost per result and recommends
testing it for nearly every campaign except retargeting [S168]. Run the
head-to-head in [testing](../playbooks/testing.md); do not assume either
side wins. Keep manual filters and warm lists, and judge by cost per
qualified result, not click volume
([retargeting ladder](meta-retargeting-ladder.md)).

## Customer lists

- Use only lists whose consent covers advertising use; record the
  basis in the plan. UAE personal-data law prohibits processing
  without consent apart from narrow exceptions [S97].
- Hash contact data before upload where the platform asks (SHA-256).
- Refresh lists monthly; stale lists lower match rates.
- Healthcare, alcohol and other sensitive categories on Google cannot
  use customer lists or lookalikes [S58].

## Worked mini-example: Rimal Roastery

Prospecting ad set: Advantage+ audience, customer list as a signal
(only the 6,100 addresses with consent on record, not all 9,400).
Retargeting: product viewers 14 days, cart abandoners 7 days.
Exclusions: purchasers 30 days, subscribers (separate upsell set).
Reason: 28% cash on delivery means many buyers are less loyal; the
exclusion stops paying twice for the same person.

## Failure modes

- Interest stacks so narrow the audience is below the learning
  need.
- Retargeting pool too small to spend: under 1,000 people a month
  cannot absorb more than a few hundred dirhams a day [judgment].
- Retargeting claimed as growth. It harvests demand created elsewhere;
  see [incrementality](incrementality.md).
Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
