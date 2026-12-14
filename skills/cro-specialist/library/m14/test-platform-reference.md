# Test platforms: what to set and what to ask, tool by tool

Verified: 2026-12-14. Read before choosing, setting up or auditing a
test tool for a client. Delivery routes and flicker sit in
[test engineering][eng]; GrowthBook set-up in [GrowthBook][gb]; the
statistics a tool must show in [platform statistics][ps]. This file
is the reference: what each class of tool offers, which settings
every client-side tool must expose, and what could not be read.

## What was read, and what was not

Read today: GrowthBook docs (self-hosted, open source), Statsig docs,
PostHog docs, the Webflow Optimize product page, the VWO (Wingify)
knowledge-base index and the Convert help-centre index. Not read:
the Optimizely, VWO, AB Tasty, Convert and Unbounce documentation
pages, which returned not-found, a bot check or a block. So the
per-tool lines below hold only what the pages read say; for the
rest the agent opens the vendor page on the day and fills the table
in the experiment plan. All paid tools are "needs the owner".

## By class

- Feature-flag and product experimentation (Statsig, PostHog, GrowthBook): an
  experiment measures whether a change moved a metric, while a feature gate
  rolls out without measuring lift [S11302]. Layers keep two tests from
  overlapping on the same users and holdouts keep a group out of every change
  [S11302][S11303]. PostHog runs Bayesian or frequentist statistics, has CUPED
  and a running-time and sample-size tool, and builds metrics from events
  already in the product [S11303]. GrowthBook offers no correction,
  Holm-Bonferroni or Benjamini-Hochberg for many metrics [S11300], and its
  sequential option works only in its frequentist engine [S11301]. Fits: logic,
  price, checkout, app and server changes. Does not fit: a marketer who cannot
  edit code and needs a visual editor.
- Visual client-side testers (Optimizely, VWO, AB Tasty, Convert):
  edit the page in the browser. Convert's help-centre index lists the
  settings that decide whether a test is sound: body hiding,
  blinking variations, single-page-app testing, split URL, bot
  filtering, query-string targeting, content-security-policy
  configuration, asynchronous tracking and privacy [S11311]. VWO's own
  knowledge base has moved to help.wingify.com [S11312]. Fits:
  text, style, layout on a stable page. Does not fit: price logic.
- Website builders (Webflow Optimize): A/B tests, personalisation and
  AI-allocated variants, and it can run on sites not built in
  Webflow [S11310]. Fits: a marketing site on Webflow. Does not fit:
  a test that needs a stats read you control: AI allocation moves
  traffic during the test and weakens a clean read.

## Settings every client-side tool must pass (rule)

1. Anti-flicker: how the original is hidden, how long, and what
   happens on a slow network (the cap and the fallback).
2. Targeting: by URL, device, language (Arabic and English pages
   separately), traffic source; exclude staff and bots.
3. Allocation: fixed split for a read; adaptive only by choice and
   written down.
4. Goals: primary metric defined on the client's own event, with
   the same definition as in the analytics tool ([conversion
   counting][cc]).
5. Statistics: which engine (fixed, sequential, Bayesian), what
   the "winner" threshold means, whether intervals are shown.
6. Consent: whether the tool sets storage before consent and how it
   reads the consent state ([consent branches](consent-and-test-branches.md)).
7. Single-page apps and caching: whether variants survive route
   changes and CDN caching.
8. Exports: raw per-visitor data so the sample-ratio check can run
   ([sample ratio][srm]).

## Traps

Trusting a tool's "95 per cent chance to win" without the plan's
size; two tools on one page; a tool script loaded late that causes
flicker and a lower score on speed ([page speed][ps2]).

## Choosing

- Marketing site, no developer, 20,000 visits a month. Fits: a
  visual client-side tool or the site builder's own testing. Does
  not fit: a flag platform (needs code). Near alternative: a
  prototype test with users before traffic.
- Shop changing delivery thresholds and prices. Fits: a flag
  platform or the shop's server-side route. Does not fit: a visual
  editor (price shown but not charged). Near alternative: a
  before-after: weaker.
- Agency with many small clients and no budget. Fits: GrowthBook
  self-hosted or PostHog's free start. Does not fit: a paid tool
  per client (needs the owner). Near alternative: hand-coded
  splits: no stats safeguards.

[eng]: ../f5/test-engineering.md
[gb]: ../f5/growthbook-setup.md
[ps]: ../../playbooks/test-platform-statistics.md
[cc]: ../../frameworks/conversion-counting.md
[srm]: ../j8/sample-ratio-diagnosis.md
[ps2]: ../../frameworks/page-speed-and-mobile.md
