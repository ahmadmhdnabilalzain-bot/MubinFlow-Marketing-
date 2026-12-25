---
name: measurement
description: >-
  Shared measurement standard for every agent: the one definition of each
  KPI, unit economics (CAC, LTV with decay and discounting, payback,
  break-even ROAS), UTM and naming conventions, event taxonomy and GA4
  event limits, the tracking stack, attribution, incrementality, test
  statistics, small-sample decisions (can we stop, how to word a verdict,
  noisy automatic rules), intervals (difference of differences, lift
  against break-even, small panels), reading test data, reconciling two
  reports, totals across levels, target-to-spend planning, benchmarks,
  data quality, consent limits and reporting cadence. Load it before
  quoting, computing or comparing any number, judging a small or noisy
  result, or setting up tracking for a UAE client.
---

# Measurement: one meaning for every number

Many agents read the same dashboards. This pack is the single definition of
each metric, of how conversions are tracked and named, and of how a test is
judged. Role packs link here and keep only their own procedures. Formulas live
in the KPI files and unit economics; do not restate them, link to them.

## Start here: the words a client uses, and the file to open

Open the file, then the section named. A file over 100 lines opens
with a map of which lines answer which question; read the map first,
then the lines it points to, not a cut of the first bytes.

- "We only have a few results", "our test is small", "can we call it", "can we
  stop early", "switch the other ad off": [small-sample-decisions.md](
  small-sample-decisions.md), sections "Can we stop or call it" and "Worded
  verdicts".
- "How big should the test be", "how long must it run":
  [small-sample-decisions.md](small-sample-decisions.md), "Sizing"; formula in
  [test-statistics.md](test-statistics.md).
- "The rule keeps pausing good ads", "it fires every few days":
  [small-sample-decisions.md](small-sample-decisions.md), "Automatic rules fire
  on noise".
- "How sure are we", "give me a range", "margin of error": [intervals.md](
  intervals.md).
- "We ran it in some branches only", "before and after": [intervals.md](
  intervals.md), "A difference of differences".
- "Does the lift pay for itself", "is the range above break-even":
  [intervals.md](intervals.md), "A lift interval".
- "We asked a few members", "eight of twelve said yes": [intervals.md](
  intervals.md), finite populations and small panels.
- "What is the test showing so far", "the two ads reached different people",
  "clicks up but sales down", "run it again", "pool the two runs", "better on
  every device but worse overall": [reading-test-data.md](
  reading-test-data.md).
- "What do we track", "event list", "recommended events", "tag plan":
  [ga4-recommended-events.md](ga4-recommended-events.md), then
  [event-taxonomy.md](event-taxonomy.md).
- "The numbers do not match", "which report is right", "the total is less than
  the sum of the parts": [reconciling-reports.md](reconciling-reports.md).
- "Reach against views", "unique people against plays": [KPIs: reach](
  kpi-reach-engagement.md), "Reach and impressions", then
  [reconciling-reports.md](reconciling-reports.md), "Totals".
- "Which method should we use to read this", "do we need a test or a model":
  [choosing-a-method.md](choosing-a-method.md).
- "How much must we spend to hit this target", "cost climbs as we scale":
  [spend-for-target.md](spend-for-target.md).
- "The platform says it sold X, did it really": [spend-for-target.md](
  spend-for-target.md), "Attributed against incremental", and
  [incrementality.md](incrementality.md).
- "Lifetime value", "customers leave over time", "cost of capital", "new
  customers include returning ones", "cost of the next customer":
  [ltv-and-cac-uncertainty.md](ltv-and-cac-uncertainty.md).
- "The event names are a mess", "naming convention", "does case matter", "name
  too long", "how many events can we send": [event-limits.md](event-limits.md),
  then [event-taxonomy.md](event-taxonomy.md).
- "The upload failed", "click too old", "how long does the import take",
  "when do I check the job":
  [google-ads-upload-errors.md](google-ads-upload-errors.md), "Exact values".
- "Refund or cancelled sale in Google Ads", "retract", "undo", "the import
  was wrong": [google-ads-adjustments.md](google-ads-adjustments.md).
- "(unassigned imported)", "match rate", "% imported", "did the upload
  work": [ga4-import-and-dedup.md](ga4-import-and-dedup.md), "After an
  upload". "How many tabs, charts, cards": [event-limits.md](event-limits.md).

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

1. One definition per metric. When a platform's own label differs from the
   dictionary, report the dictionary name and note the platform label beside it.
2. Report the denominator. A rate without its base (impressions, reach,
   sessions, followers) is not a number.
3. A claim of cause needs a design: an experiment, a holdout or a documented
   before-and-after with controls. A platform's attributed conversions are a
   claim, not a measurement of lift.
4. The client's own baseline beats any outside benchmark. Use a benchmark to
   frame a conversation, never to set a target alone.
5. Profit decides spend, not revenue. Compare return on ad spend with the
   break-even point from [unit economics](unit-economics.md).
6. Fix tracking before optimising. A bid or budget decision on broken events is
   worse than none.
7. Consent and law set what may be collected. Measure inside those limits, model
   the gap, and say which numbers are modelled.
8. Write the decision rule before the test starts: metric, minimum effect,
   sample, stop date. Change none of it after looking.

## Defaults (one per metric; other packs link here)

- Engagement rate: by reach for organic posts; by impressions for paid ads; by
  followers only to compare accounts (kpi-reach-engagement).
- Hook rate: 3-second views / impressions (kpi-reach-engagement).
- GA4 "engagement rate" is called engaged-session rate here.
- Conversion rate: session conversion rate for site and landing pages
  (kpi-traffic-conversion).
- LTV, payback, break-even, target cost: on contribution, never gross margin;
  CAC reported as media CAC with fully loaded CAC beside it (unit-economics).
- Sample size: the house figure at two-sided 5 percent, 80 percent power,
  unpooled variances (test-statistics).
- Tolerances for reconciling figures: data-quality-checklist.

## Definition of done for a number

A number leaves the agency only with its metric name, formula or link to
it, date range, time zone, currency, source system, attribution window
where it applies, and any known gap (consent loss, tracking fault,
partial period). Estimates carry a range. Modelled values are labelled.

## Escalate

- Tracking found broken, double-counting or missing a primary conversion: to the
  marketing analyst and the web developer, same day.
- A client target that the unit economics cannot support: to the marketing
  strategist and the account manager, with the arithmetic.
- A request to report a figure the data cannot support, or to claim compliance:
  to the account manager; do not publish it.
- Consent, health or finance claims in tracking or reports: to the compliance
  pack's owner through the account manager.

## Router
- [KPIs: reach, attention and engagement](kpi-reach-engagement.md): read when
  defining or comparing reach, impressions, views or any variant of engagement
  rate.
- [KPIs: traffic and conversion](kpi-traffic-conversion.md): read when
  reporting sessions, engaged sessions, click-through, conversion rate or lead
  quality.
- [KPIs: cost, revenue and retention](kpi-cost-revenue-retention.md): read when
  computing CPM, CPC, CPL, CPA, ROAS, AOV, churn or repeat rate.
- [Metrics by funnel stage](funnel-metrics.md): read when choosing which metric
  judges a campaign, or separating leading from lagging.
- [Unit economics](unit-economics.md): read when setting a target CPA or ROAS,
  checking viability, or working CAC, LTV and payback.
- [Enquiry source](lead-source-in-crm.md): read for CRM fields; [test sums and
  claims](test-sums-and-claims.md): before an ad test.
- [UTM convention](utm-convention.md), [case](utm-case-normalisation.md): read
  when tagging any link or when traffic is direct or split.
- [Naming conventions](naming-conventions.md): read when naming a campaign, ad
  set, ad, creative file or email.
- [Event taxonomy](event-taxonomy.md): read when specifying or auditing events,
  parameters or what counts as a conversion.
- [GA4 recommended events](ga4-recommended-events.md): read for the recommended
  event names by journey stage, before an event list.
- [Tracking stack](tracking-stack.md): read when setting up a tag manager,
  analytics, pixels, enhanced conversions, call or chat tracking.
- [Server-side events and de-duplication](server-side-and-dedup.md): read when
  adding server events, or when browser and server counts disagree.
- [First-party data stack](first-party-data-stack.md): read when building a
  warehouse, sending CRM data to an ad platform, using Customer Match, custom
  audiences, a clean room, the tag gateway or the Data Manager API.
- [Small and noisy results](small-sample-decisions.md): read when someone asks
  whether a small or early result can be called, how to word it, or why an
  automatic rule keeps misfiring.
- [Intervals](intervals.md): read when a range is needed for a difference of
  differences, a lift against break-even, a survey of a small population or a
  proportion from a small panel.
- [Reading test data](reading-test-data.md): read when a test is in flight,
  arms reached unequal audiences, metrics disagree, a result needs repeating, or
  data is split by segment. Also: "re-run", "run it again", "pool the two runs",
  "second test disagrees", "inconclusive, run it longer"; first ask whether the
  repeat was planned.
- [Reconciling reports](reconciling-reports.md): read when two reports for one
  period disagree, or totals across levels do not add up.
- [Spend for a target](spend-for-target.md): read when a target must be turned
  into a budget, or attributed and incremental return differ.
- [Lifetime value and CAC under uncertainty](ltv-and-cac-uncertainty.md): read
  when LTV needs decay and discounting, new-customer CAC includes returning
  customers, or average and marginal cost differ.
- [Event limits in GA4](event-limits.md): read when naming events, checking
  length or count limits, or auditing near-duplicate names.
- [GA4 and GTM build playbook](playbooks/gtm-ga4-build.md): read to build or
  audit tracking; the check runs on your text.
- [GA4 set-up](ga4-property-setup.md), [data settings](ga4-data-settings.md),
  [key events](ga4-conversions-audiences.md): read for GA4 Admin.
- [Default channel group](ga4-default-channel-group.md): read when traffic
  lands in the wrong channel, or for engaged-session rules.
- [BigQuery and API](ga4-bigquery-and-api.md): read for export, server events.
- [GTM container](gtm-web-container.md), [consent](gtm-consent-mode.md),
  [server](gtm-server-side.md), [debugging](gtm-debugging.md): any Tag Manager
  task.
- [Tracking examples](library/examples/index.md): read for a plan for a clinic,
  cafe, shop, B2B firm or home service.
- [Clean rooms, tag gateway](clean-rooms-and-tag-gateway.md): read if proposed.
- [Attribution](attribution.md), [GA4 windows](ga4-attribution-settings.md):
  read when counts disagree, or choosing a model, window or counting.
- [Incrementality](incrementality.md): read when asked whether a channel truly
  adds sales, or planning a holdout, geo test or lift study.
- [Choosing a method](choosing-a-method.md): read when deciding between a mix
  model, lift test, attribution or experiment for a decision.
- [Reading method results](reading-method-results.md): read after any of those
  four tools has run, before writing what it means.
- [Platform against analytics counts](platform-vs-analytics-counts.md): read
  when "engaged" means different things or platform and GA4 counts differ.
- [Lift and reach metrics](lift-and-reach-metrics.md): read for lift study
  fields, unique reach, frequency, Meridian calibration names.
- [Test statistics](test-statistics.md): read when sizing, running or judging
  any test, or reading a change in a rate.
- [Using benchmarks](benchmarks.md): read when a client or report asks for an
  outside comparison.
- [Data-quality checklist](data-quality-checklist.md): read before trusting,
  sending or building on any report.
- [Consent and privacy limits](consent-and-privacy.md): read when tracking,
  consent banners, hashing or messaging consent are in play.
- [Reporting cadence](reporting-cadence.md): read when planning what is
  reviewed daily, weekly, monthly or quarterly, and by whom.
- [Offline events](offline-events-to-ga4.md), [import](
  ga4-import-and-dedup.md): read when a CRM sale reaches GA4, or an order may
  count twice.
- [Google Ads conversion upload](google-ads-conversion-upload.md): Ads uploads,
  identifiers, Data Manager API; [errors](google-ads-upload-errors.md),
  [adjustments](google-ads-adjustments.md).
- [Replay consent](replay-and-heatmap-consent.md): read before a heatmap tool.
- [Panel traffic estimates](panel-traffic-estimates.md): read when a tool's
  competitor traffic number is quoted or used.
- [Sources](sources.md): read when you need the origin or retrieval date of a
  cited fact.

Brand-lift budgets, geo tests and DOOH proof of play are in
[uae-media-buying](../uae-media-buying/SKILL.md) measurement.md. AI-crawler
hits in logs are crawl, not citation or referral; see seo-specialist
playbooks/log-file-analysis. UAE law and platform ad policy:
[compliance](../compliance/SKILL.md). Format limits:
[platform specs](../platform-specs/SKILL.md). UAE calendar and buying
habits: [UAE market](../uae-market/SKILL.md).
