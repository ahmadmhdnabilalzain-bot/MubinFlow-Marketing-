# PageSpeed metrics, thresholds and the lab versus field gap

Verified: 2026-12-10; vitals page and CrUX guide re-read 2026-12-14
[S14310][S14311][S14312]

## Use this when

Interpreting a PageSpeed answer, writing a speed finding, or
deciding whether a score is worth a client's money.

## Core Web Vitals

Three metrics, each judged at the 75th percentile of page loads,
segmented by mobile and desktop [S27]:

- Largest Contentful Paint (LCP), loading: good at 2.5 seconds or
  less [S27].
- Interaction to Next Paint (INP), responsiveness: good at 200
  milliseconds or less [S27].
- Cumulative Layout Shift (CLS), visual stability: good at 0.1 or
  less [S27].

A page passes when all three meet their target at the 75th
percentile [S27]. INP replaced First Input Delay (FID) as the
interactivity vital on 12 March, announced in a web.dev post that
also deprecates FID [S33]; the page read lists INP as stable [S27].
The post's year did not show in the excerpt read; the live answers
below carry no FID, which matches.

Band edges, measured in a live answer on 2026-12-10 (`distributions`
of a field metric): LCP good up to 2,500 ms, poor over 4,000;
INP good up to 200 ms, poor over 500; CLS good up to 0.10, poor
over 0.25 (the values are scaled by 100); FCP good up to 1,800 ms,
poor over 3,000; experimental time to first byte good up to 800 ms,
poor over 1,800 [measured]. Take edges from `distributions` in each
answer, which carries `min` and `max` for FAST, AVERAGE and SLOW
[S26].

Stable Core Web Vitals do not change more than once a year, with
notice and a public changelog [S27]. Re-read the page before a
client report.

## Lab and field

- Field (real visitors): from the Chrome User Experience Report,
  shown in `loadingExperience` (the page) and
  `originLoadingExperience` (the whole origin) [S25][S26][S27].
  It exists only where enough Chrome visitors reached the page or
  origin; a small or new site often has none.
- Lab (one simulated load): Lighthouse, in `lighthouseResult`
  [S25]. It is a diagnostic; Google says lab testing does not
  replace field measurement, because device, network and
  interaction change the scores [S27].
- Lighthouse cannot measure INP; the lab proxy is Total Blocking
  Time (TBT) [S27].
- Field data is the answer to "how do real people experience the
  site"; lab data is the answer to "what is slowing it down".
  Never present a lab score as the site's real speed.
- The get-started page's summary says the real-world data is to be
  discontinued in this API; the page text still describes it
  [S25]. Check the live answer; the product's adapter records "not
  read" when field data is absent (adapter-today.md).

## The performance score

- A weighted average of metric scores; the Opportunities and
  Diagnostics do not feed it [S28].
- Lighthouse 10 weights: FCP 10 per cent, Speed Index 10, LCP 25,
  TBT 30, CLS 25. Lighthouse 8 had Time to Interactive at 10 and
  CLS at 15 [S28]. Measured: a 2026-12-10 run reported Lighthouse
  13.7.0 with weights FCP 10, LCP 25, TBT 30, CLS 25, Speed Index
  10, the same as version 10 [measured]. Still read the weights
  from `categories.performance.auditRefs[].weight` and the version
  from `lighthouseVersion` in each answer [S26].
- Each metric value is mapped to 0 to 100 on a log-normal curve
  set by HTTP Archive data: the 25th percentile maps to 50 and the
  8th percentile to 90 [S28]. Near 0.96 there is diminishing
  return: going from 99 to 100 needs about the same improvement as
  90 to 94 [S28].
- Colour bands: 0 to 49 poor, 50 to 89 needs improvement, 90 to 100
  good [S28].
- Desktop and mobile use different curves (since Lighthouse 6)
  [S28]; do not compare a desktop score with a mobile one.

## Variability

The page lists causes of a fluctuating score: A/B tests and ad
changes, traffic routing, a different test device, browser
extensions and antivirus [S28]. In practice:

- Run at least three times and report the median and the spread.
  [judgment]
- A change under 5 points between runs is noise. [judgment]
- Compare like with like: same strategy, same hour, same
  Lighthouse version.

## Decision rules

- Field passes all three vitals: do not sell speed work on score
  alone.
- Field fails one vital: find which metric, then the audit that
  explains it (LCP element, long tasks, shifting images).
- No field data: say so; use lab metrics as directional only and
  say "lab estimate".
- Lab mobile score under 50 with field passing: the lab throttling
  is harsher than real visitors; report the field.
- Lab good, field poor: real devices or networks, third-party
  scripts, logged-in states or heavy interaction that the lab did
  not run. Trust the field.

## Failure modes

- Quoting a score without strategy, version and date.
- Reporting a lab INP: none exists; TBT is a proxy [S27].
- Comparing a page's field data with an origin's.
- Telling a client "your site passes" from one good lab run.

## Read again on 2026-12-14

- The web.dev vitals page (last updated 31 October 2024) still sets
  the targets at the 75th percentile: LCP 2.5 s, INP 200 ms, CLS
  0.1; a page passes only if all three pass; INP is stable and
  replaced FID in 2024; Lighthouse cannot measure INP and TBT is
  the lab proxy [S14312].
- Where the field data comes from: the Chrome UX Report is a 28-day
  rolling aggregate, refreshed daily at about 04:00 UTC (08:00 in
  the UAE) with no service level agreement, so a fix shipped today
  moves the number slowly and repeated calls on one day give the
  same answer [S14311].
- `collectionPeriod` always reads 28 days even for a page launched
  last week; it names the window aggregated, not the span of data
  [S14311].
- CrUX splits by form factor (`PHONE`, `TABLET`, `DESKTOP`) and the
  `form_factors` metric gives the share of loads by device; a UAE
  site is often 85 to 95 per cent phone, so judge mobile first
  [S14311][judgment on the UAE share: measure per site].
- The PageSpeed page (last updated 2025-08-28) says Google plans to
  stop returning real-world data from this API and recommends the
  CrUX API and CrUX History API instead [S14310].

## Choosing

- One quick look at a page: PageSpeed Insights, mobile, median of
  three runs.
- Is the site passing, for a report: CrUX API field data for the
  origin and for the page; PageSpeed only for the lab diagnosis.
- Did the fix work, over weeks (within a search order only; a delivered
  website is not watched, 4qt, 4rz): CrUX History API, weekly points, not
  daily PageSpeed runs.
- No field data (small site): say so; use lab as directional and
  do not sell a vitals pass or fail.
- Competitor comparison: origin field data on both, same form
  factor; never one site's page against another's origin.

## More traps

- Calling a fix "not working" after three days: the 28-day window
  still holds 25 days of old loads.
- Quoting the lab score to a client who has field data that passes.
- Reading a CrUX origin figure as the page's figure when the
  page-level record is missing.
- Using INP from Lighthouse: none exists [S14312].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
