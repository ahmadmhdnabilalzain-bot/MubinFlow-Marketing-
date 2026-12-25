# Metrics by funnel stage

Use when deciding which metric judges a campaign, how long to wait
before judging it, and which metrics warn early. Do not judge a
bottom-funnel campaign on top-funnel metrics, or the reverse.

Verified: 2026-12-14 (GA4 funnel and engagement pages, MRC viewability
and Meta WhatsApp pricing read; definitions below say which is which).

Formulas for each metric are in the KPI files:
[reach and engagement](kpi-reach-engagement.md),
[traffic and conversion](kpi-traffic-conversion.md),
[cost, revenue and retention](kpi-cost-revenue-retention.md).

## The stages

1. **Reach and attention**: did the right people see it?
   Metrics: reach, frequency, impressions, viewable impression rate,
   video view rate, thumb-stop (3-second) rate, CPM, share of voice,
   branded search volume.
2. **Interest and engagement**: did they react?
   Metrics: engagement rate by reach, saves, shares, click-through
   rate, link clicks, cost per click, profile visits, follower growth.
3. **Visit and intent**: did they arrive and look?
   Metrics: landing page views, engaged sessions, engaged-session rate
   (analytics), scroll depth, pages per session, add to cart, view of
   pricing or booking page, WhatsApp click-to-chat starts.
4. **Conversion**: did they act?
   Metrics: leads, bookings, purchases; conversion rate; cost per lead,
   cost per acquisition, return on ad spend.
5. **Qualification and sale**: was it a real customer?
   Metrics: qualified lead rate, show rate, sales-accepted lead, close
   rate, revenue, average order value, margin.
6. **Retention and advocacy**: did they stay and refer?
   Metrics: repeat purchase rate, churn, renewal, lifetime value,
   review count and rating, referral share, net promoter score.

## Leading and lagging

- A **leading** metric moves within days and predicts a later result:
  frequency, click-through rate, landing-page engaged rate, cost per
  lead, add-to-cart rate, lead response time.
- A **lagging** metric moves after weeks and is the result: revenue,
  close rate, return on ad spend after returns, churn, lifetime value.
- Rule: manage daily and weekly on leading metrics that you have shown
  to correlate with the lagging one for this client; judge monthly and
  quarterly on lagging ones [judgment].
- A leading metric earns that status only after a check: in at least
  eight weekly data points, does it move before the lagging metric in
  the same direction? If not, drop it from decisions [judgment].

## Which stage judges which campaign

- Awareness campaign: reach, frequency, cost per thousand reached,
  attention rate. Pair it with a brand lift study or branded-search
  trend when budget allows (see [incrementality](incrementality.md)).
  Do not judge it on last-click sales.
- Traffic campaign: cost per landing page view and engaged-session rate.
  A low cost per click with a low engaged rate means junk clicks.
- Lead generation: cost per qualified lead, not cost per lead, once a
  qualification signal exists. Cost per lead is a leading proxy only.
- E-commerce sales: contribution-based return (see
  [unit economics](unit-economics.md)) and blended efficiency.
- Retention: repeat rate and revenue per customer, against a holdout.

## Failure modes

- **Vanity lock-in**: reporting followers and reach because they rise.
  Detect: the monthly report has no metric that can fall because of a
  bad decision.
- **Stage mismatch**: an awareness post judged on conversions, killed
  after two weeks, while the funnel below it starves.
- **Proxy drift**: cost per lead falls while qualified rate falls
  faster. Detect by reporting cost per qualified lead beside it.
- **Wrong lag**: judging a 45-day-cycle B2B campaign at day 14. State
  the sales-cycle lag in the measurement plan and judge cost per lead
  now, cost per client after the lag.

## Choosing the north-star and the guardrails

- One primary metric per campaign; two or three guardrails that must
  not worsen (for example: cost per qualified lead primary; show rate
  and complaint rate as guardrails).
- Write both before launch. A campaign without a stated primary metric
  cannot be judged and will be judged on whatever looks best.

## Building the funnel in GA4, read 2026-12-14

Google's funnel exploration page [S14328] sets these rules:
- Up to 10 steps and up to 4 segments; a step is an event or a
  dimension condition, never a metric; steps can be "directly" or
  "indirectly followed by", with an optional time limit per step.
- An open funnel lets a user enter at any step; a closed funnel
  counts only users who enter at the first step. A user who skips a
  step drops out and is not counted in later steps.
- With a breakdown, a user is credited to the first value seen: a
  person who starts on a phone and finishes on a desktop counts as
  phone for the whole journey [S14328].
- "Show elapsed time" gives the average time between steps; only the
  first of repeated events counts [S14328].

Choosing:
- Landing page to enquiry on one site: closed funnel, "indirectly
  followed by", a 1-day limit on the last step.
- Where do people arrive mid-way (email link to booking page): open
  funnel, and say that step counts include people who skipped.
- Device split of a booking funnel: do not trust the breakdown for
  cross-device journeys; compare step rates by first device only.
- Funnel between the form and the signed contract: CRM stages in the
  warehouse, not GA4 [S14328][judgment].

Traps: a closed funnel with the wrong first step shows near-zero
and gets blamed on the site; a funnel on a custom event with a
different name per page; reading a step-to-step rate as a
conversion rate without the open or closed setting stated.

## Where each stage metric's definition comes from

Read 2026-12-14. A vendor definition is quoted from the vendor's page;
an agency rule is marked [judgment] and may be changed by the brief.

- Viewable impression (display): 50 percent of pixels in view for one
  continuous second; 30 percent for ad units of 242,500 pixels or
  more [S18018]. Video has its own rule; read it before quoting.
- Engaged session: more than 10 seconds, or a key event, or 2 or more
  page or screen views [S14344]. Scroll depth, pages per session and
  the funnel steps are GA4 events you configure; they have no
  vendor-set threshold.
- Funnel exploration limits (10 steps, 4 segments, open or closed):
  [S14328].
- WhatsApp click-to-chat start: a click on a click-to-WhatsApp ad
  opens the free entry point window for up to 7 days once you answer
  [S19504]; the start itself is an ad-platform result, not a GA4 key
  event unless you create one.
- Thumb-stop (3-second) rate, hold rate and share of voice: agency
  ratios built from the platforms' own view counts [judgment]; see
  [reach and engagement](kpi-reach-engagement.md) for the counts.
- Leading-metric test (eight weekly points) and the primary plus
  guardrail rule: agency rules [judgment], not vendor settings.

Choosing: quote a vendor definition when a client compares to a
platform screen; quote the agency rule only when the report names it
as ours. If two stage metrics disagree, report the vendor-defined one
first and the ratio second.
