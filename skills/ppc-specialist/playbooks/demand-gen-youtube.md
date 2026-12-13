# Playbook: build Demand Gen and YouTube

Verified: 2026-12-10

## Trigger

The plan needs visual or video reach on Google surfaces, or a client
wants to replace Display campaigns.

## Inputs

`paid-media-plan`, `design-deliverable` (images, video), audience lists.

## Steps

1. Pick the type. Demand Gen runs on YouTube including Shorts,
   Discover, Gmail, Maps and the Display Network with image, video,
   carousel and product-feed formats [S30]. Video campaigns serve
   reach, views, engagement and sequence goals [S32].
2. Follow Google's Demand Gen guidance for set-up [S31].
   Check status of older types: Video action campaigns have been
   upgraded to Demand Gen, and Display campaigns are moving into
   Demand Gen on Google's timetable [S30]; do not build new
   campaigns of retired types.
3. Assets: images at 1.91:1, 1:1 and 4:5; video horizontal, square and
   vertical; carousels of 2 to 10 cards [S30]. Match to the
   designer's [platform specs](../../platform-specs/SKILL.md).
4. Audiences: lookalike-style signals from customer lists, site
   visitors, custom segments. Sensitive categories cannot use customer
   lists [S58].
5. Bidding: Maximise clicks, target CPA, Maximise conversions or
   value-based [S30]. Minimum average daily budget is USD 5 or its
   equivalent, and a target CPA wants a budget of 10 times the
   target [S30].
6. Value-based target ROAS: use the Demand Gen volume in
   [bidding](../frameworks/bidding.md).
7. Frequency: for video reach choose target frequency where offered
   ([frequency](../frameworks/frequency-placements.md)).
8. Measure: judge on assisted and lift, not on last click
   ([incrementality](../frameworks/incrementality.md)).

## Decision points

- Channel controls: run across all channels unless a creative needs one
  (a vertical creator video for Shorts only). Google's guidance is that
  all-channel delivery finds the lowest CPA over time [S807][S808].
- Bidding ladder: start on Maximise conversions. Demand Gen Target ROAS
  has a Google start condition (about 50 conversions in 35 days; read
  the help page on the day); Target CPA states no start minimum.
  Google's 30 conversions is a guide for when to judge results, not a
  start rule. Target CPC and Maximise clicks serve traffic goals only
  and need no conversion tracking [S807][S809].
- Budget: at least 10 times the target CPA, and under 80% of budget spent
  when healthy [S807]. Rules for change size, waiting time and
  evaluation are in
  [Google scaling rules](../frameworks/google-scaling-rules.md).
- Product feed: Demand Gen can use a Merchant Center feed, with
  promotion assets on Shorts and in-stream when a feed is linked [S808].
- Lookalike segments (past buyers, site visitors, channel viewers) can
  extend reach; customer lists need consent and cannot use sensitive
  categories [S808][S58].
- Experiments: one variable; creative, audience, feed or bid strategy,
  not budget; 50 conversions an arm; 50/50 split [S826]. When volume is
  short, test on a shallow goal such as add to cart [S826].
- Measurement: brand, search and conversion lift exist for Demand Gen and
  YouTube; Brand Lift in Demand Gen is on an allowlist [S808]. Ask the
  Google representative before promising a study to a client.
- Creator videos: the creator partnerships hub in Google Ads manages
  sponsored creator video discovery and reporting for linked videos
  [S809]; permits and paid-use clauses still apply
  ([creator ads](creator-spark-partnership-ads.md)).
- Display campaigns are moving into Demand Gen; Video action campaigns
  have been upgraded [S30][S809]. Do not build either as a new type.

- Retargeting-only Demand Gen under 5,000 users: not worth a campaign;
  fold into Meta retargeting.
- Awareness goal with no lift study: report reach and cost per
  thousand people reached, not return.

## Quality gate

All aspect ratios present; target set from break-even; brand-safety
exclusions set.

## Output

`campaign-build` block.

## Failure modes

- Budget under the 10 times target CPA rule: no learning.
- Video with sound-dependent message on muted placements.
- Measuring top-of-funnel on last-click ROAS.

## Spend guardrail

Daily cap per plan; no raise in the first 7 days.

## Effort

Three hours plus asset production lead time.
