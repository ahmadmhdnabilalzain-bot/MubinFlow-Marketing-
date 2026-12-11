---
name: measurement
description: >-
  Shared measurement standard for every agent: the one definition of each
  KPI (reach, engagement rate variants, traffic, conversion, cost, revenue,
  retention), unit economics (CAC, LTV, payback, break-even ROAS), UTM and
  naming conventions, the event taxonomy for lead generation and
  e-commerce, the tracking stack (tag manager, pixels, server-side events,
  de-duplication, enhanced conversions, consent mode, offline import),
  attribution, incrementality, test statistics (sample size, power,
  peeking, sample-ratio mismatch), benchmark use, data-quality checks,
  consent limits and reporting cadence. Load it before quoting, computing
  or comparing any number, or setting up tracking for a UAE client.
---

# Measurement: one meaning for every number

Seventeen agents read the same dashboards. This pack is the single
definition of each metric, of how conversions are tracked and named, and
of how a test is judged. Role packs link here and keep only their own
procedures. Formulas live in the KPI files and in unit economics; do not
restate them elsewhere, link to them.

## How to use the pack

1. Name the number you need. Find its definition in the KPI files and
   quote the formula and the platform it comes from.
2. Before comparing two numbers, confirm they share a definition, a
   window, a time zone and a currency. If not, say so and do not compare.
3. Before trusting a report, run the
   [data-quality checklist](data-quality-checklist.md).
4. Before judging a test or a change in performance, read
   [test statistics](test-statistics.md); a lift inside the noise is not
   a result.
5. Where a source cannot be opened or a platform figure may have moved,
   say the figure is unverified and give the page to check.

## Operating principles

1. One definition per metric. When a platform's own label differs from
   the dictionary, report the dictionary name and note the platform
   label beside it.
2. Report the denominator. A rate without its base (impressions, reach,
   sessions, followers) is not a number.
3. A claim of cause needs a design: an experiment, a holdout or a
   documented before-and-after with controls. A platform's attributed
   conversions are a claim, not a measurement of lift.
4. The client's own baseline beats any outside benchmark. Use a
   benchmark to frame a conversation, never to set a target alone.
5. Profit decides spend, not revenue. Compare return on ad spend with
   the break-even point from [unit economics](unit-economics.md).
6. Fix tracking before optimising. A bid or budget decision on broken
   events is worse than none.
7. Consent and law set what may be collected. Measure inside those
   limits, model the gap, and say which numbers are modelled.
8. Write the decision rule before the test starts: metric, minimum
   effect, sample, stop date. Change none of it after looking.

## Defaults (one per metric; other packs link here)

- Engagement rate: by reach for organic posts; by impressions for paid
  ads; by followers only to compare accounts (kpi-reach-engagement).
- Hook rate: 3-second views / impressions (kpi-reach-engagement).
- GA4 "engagement rate" is called engaged-session rate here.
- Conversion rate: session conversion rate for site and landing pages
  (kpi-traffic-conversion).
- LTV, payback, break-even, target cost: on contribution, never gross
  margin; CAC reported as media CAC with fully loaded CAC beside it
  (unit-economics).
- Sample size: the house figure at two-sided 5 percent, 80 percent
  power, unpooled variances (test-statistics).
- Tolerances for reconciling figures: data-quality-checklist.

## Definition of done for a number

A number leaves the agency only with its metric name, formula or link to
it, date range, time zone, currency, source system, attribution window
where it applies, and any known gap (consent loss, tracking fault,
partial period). Estimates carry a range. Modelled values are labelled.

## Escalate

- Tracking found broken, double-counting or missing a primary
  conversion: to the marketing analyst and the web developer, same day.
- A client target that the unit economics cannot support: to the
  marketing strategist and the account manager, with the arithmetic.
- A request to report a figure the data cannot support, or to claim
  compliance: to the account manager; do not publish it.
- Consent, health or finance claims in tracking or reports: to the
  compliance pack's owner through the account manager.

## Router

- [KPIs: reach, attention and engagement](kpi-reach-engagement.md): read
  when defining or comparing reach, impressions, views or any variant of
  engagement rate.
- [KPIs: traffic and conversion](kpi-traffic-conversion.md): read when
  reporting sessions, engaged sessions, click-through, conversion rate
  or lead quality.
- [KPIs: cost, revenue and retention](kpi-cost-revenue-retention.md):
  read when computing CPM, CPC, CPL, CPA, ROAS, AOV, churn or repeat
  rate.
- [Metrics by funnel stage](funnel-metrics.md): read when choosing which
  metric judges a campaign, or separating leading from lagging.
- [Unit economics](unit-economics.md): read when setting a target CPA or
  ROAS, checking viability, or working CAC, LTV and payback.
- [UTM convention](utm-convention.md): read when tagging any link or
  when traffic shows as direct, unassigned or split across spellings.
- [Naming conventions](naming-conventions.md): read when naming a
  campaign, ad set, ad, creative file or email.
- [Event taxonomy](event-taxonomy.md): read when specifying or auditing
  events, parameters or what counts as a conversion.
- [Tracking stack](tracking-stack.md): read when setting up a tag
  manager, analytics, pixels, enhanced conversions, call or chat tracking
  or offline import.
- [Server-side events and de-duplication](server-side-and-dedup.md): read
  when adding server events, or when browser and server counts disagree.
- [First-party data stack](first-party-data-stack.md): read when
  building a warehouse, sending CRM data to an ad platform, using
  Customer Match, custom audiences, a clean room, the Google tag gateway
  or the Data Manager API.
- [Attribution](attribution.md): read when platform and analytics numbers
  disagree, or choosing a model or window.
- [Incrementality](incrementality.md): read when asked whether a channel
  truly adds sales, or planning a holdout, geo test or lift study.
- [Choosing a method](choosing-a-method.md): read when deciding between
  a mix model, lift test, attribution or experiment for a decision.
- [Reading method results](reading-method-results.md): read after any of
  those four tools has run, before writing what it means.
- [Test statistics](test-statistics.md): read when sizing, running or
  judging any test, or reading a change in a rate.
- [Using benchmarks](benchmarks.md): read when a client or report asks
  for an outside comparison.
- [Data-quality checklist](data-quality-checklist.md): read before
  trusting, sending or building on any report.
- [Consent and privacy limits](consent-and-privacy.md): read when
  tracking, consent banners, hashing or messaging consent are in play.
- [Reporting cadence](reporting-cadence.md): read when planning what is
  reviewed daily, weekly, monthly or quarterly, and by whom.
- [Offline events to GA4](offline-events-to-ga4.md): read when a CRM
  sale or call must appear in GA4.
- [Heatmap and recording consent](replay-and-heatmap-consent.md): read
  when installing a replay or heatmap tool.
- [Panel traffic estimates](panel-traffic-estimates.md): read when a
  tool's competitor traffic number is quoted or used.
- [Sources](sources.md): read when you need the origin or retrieval date
  of a cited fact.

Brand-lift budgets, geo tests and DOOH proof of play are in
[uae-media-buying](../uae-media-buying/SKILL.md) measurement.md. AI-crawler
hits in logs are crawl, not citation or referral; see seo-specialist
playbooks/log-file-analysis.md.

Cross-pack facts (UAE law, platform ad policy) live in the compliance
pack: [compliance](../compliance/SKILL.md). Format limits live in
[platform specs](../platform-specs/SKILL.md). UAE calendar and buying
habits live in [UAE market](../uae-market/SKILL.md).
