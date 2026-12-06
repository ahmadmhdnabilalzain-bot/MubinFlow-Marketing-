# Playbook: build Demand Gen and YouTube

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
6. Value-based target ROAS needs 50 conversions in 35 days, 10 in the
   last 7, per campaign (or 100 account-wide) [S18].
7. Frequency: for video reach choose target frequency where offered
   ([frequency](../frameworks/frequency-placements.md)).
8. Measure: judge on assisted and lift, not on last click
   ([incrementality](../frameworks/incrementality.md)).

## Decision points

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
