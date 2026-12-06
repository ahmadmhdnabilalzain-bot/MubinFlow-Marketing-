# Tools the CRO Specialist operates

Verified: 2026-12-06. Prices change and are not recorded here; read the
vendor's page on the day and tell the performance-lead before any spend
(spending money is the owner's decision).

## Analytics: Google Analytics 4

- Use for: funnels, segments, events, key events.
- Settings that matter: mark conversion events as key events (up to
  30 in a standard property; applies from that date, not to history)
  [S18]; build funnel explorations with up to 10 steps and up to four
  segments compared [S19]; send `generate_lead` for completed lead
  actions [unverified].
- Limits: data thresholds can withhold rows with few users on small
  sites [unverified]; sampling and consent loss affect counts.
- What its interface lets a program do: events are sent from the site
  or tag manager; reports can be read through Google's reporting
  interfaces. Ask the marketing-analyst for the extraction method.
- Pitfalls: renaming events mid-test; payment pages on other domains
  breaking sessions; no events for WhatsApp and calls unless built.

## Heatmaps and recordings

- Microsoft Clarity: free; heatmaps, recordings, funnels, smart events
  [S17]. Its FAQ states no traffic limits or sampling, recording data
  kept up to 30 days, and without cookie consent in consent-required
  regions sessions fragment and full replays are unavailable [S17].
  Smart events are code-free (button clicks, API events, page visits)
  with a cap of 20 custom smart events [unverified]. Use as the default for
  small clients.
- Hotjar: closed to new accounts, with a legacy free plan limited to 35
  sessions a day; its successor tools sit under Contentsquare [unverified].
  Do not plan new work on Hotjar.
- PostHog: heatmaps, session replay, surveys and experiments in one
  product, with free monthly allowances (see the vendor's pricing
  page) [unverified]. Needs an event-based setup; suited to clients with a
  developer.
- Pitfall: form field masking; heatmaps built on small samples.

## Surveys

- On-site and post-purchase surveys: Clarity and PostHog cover
  basic surveys [unverified]; an email or WhatsApp question works at no
  tooling cost.
- Limits: response caps on free plans.
- See [survey design](frameworks/survey-design.md).

## A/B testing platforms (after Google Optimize)

- Google Optimize and Optimize 360 became unavailable on 30 September
  2023; Google pointed users to third-party testing tools that
  integrate with GA, naming AB Tasty, Optimizely and VWO [S1].
- What each needs:
  - VWO: a snippet on the page; sales-led plans; help pages describe
    minimum detectable effect and sample size [unverified].
  - Optimizely: sales-led; documentation recommends running a test for
    at least one business cycle (seven days) [S15] and has a sample
    size calculator [unverified].
  - GrowthBook: open source and a free cloud tier exist; a
    JavaScript SDK runs client-side; the free tier lacks some
    statistics features (check the vendor page) [unverified].
  - Statsig: a free developer tier with experiments is offered [unverified];
    client and server SDKs.
  - PostHog Experiments: built on feature flags, within the
    free allowances [unverified].
  - Shopify: Rollouts can schedule and A/B test whole themes,
    checkout and customer account configurations; it compares entire
    set-ups, not single elements [unverified].
- Choosing: Shopify clients with enough traffic use Rollouts for big
  changes; content sites use a client-side tool with a snippet; a
  client with a developer may use feature flags. Below the traffic
  thresholds of [test statistics](frameworks/test-statistics.md), buy
  no tool.
- Pitfalls: flicker (variant shown after the original), added script
  weight harming speed, consent blocking assignment, tools that count
  visitors differently from GA4. Compare counts with GA4 for a week
  before trusting a tool.

## Page speed

- PageSpeed Insights shows field data (Chrome UX Report) and lab
  data (Lighthouse); thresholds at the 75th percentile: LCP 2.5 s, INP
  200 ms, CLS 0.1 [S2][S3]. Lighthouse cannot measure INP [S2].
- Use also on a real mid-range phone with throttled network.
- Limits: low-traffic sites may have no field data.

## Phone number and form libraries

- libphonenumber (or a wrapper) for validation and formatting of UAE
  numbers [S24].

## Trackers for chat and phone

- WhatsApp click-to-chat links with prefilled text [S23]; Meta
  click-to-WhatsApp ads need a Page linked to a number [unverified]; call
  tracking is a vendor service, chosen with the ppc-specialist.
