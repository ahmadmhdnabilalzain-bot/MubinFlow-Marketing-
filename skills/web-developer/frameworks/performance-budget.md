# Performance budget

Use when a page is specified, built or judged for weight and speed.
Skip the formal budget for a one-off internal page nobody reaches from
ads or search.

Verified: 2026-12-06

## What the thresholds are

- Core Web Vitals "good": LCP 2.5 s or less, INP 200 ms or less, CLS
  0.1 or less, each at the 75th percentile of real page loads, mobile
  and desktop assessed separately. A page passes when all three do.
  [S1][S2]
- LCP above 4.0 s is "poor". [S3] INP above 500 ms is "poor". [S2]
- Lighthouse weights (version 10 listing): total blocking time 30%,
  LCP 25%, CLS 25%, first contentful paint 10%, speed index 10%.
  Check the page for your Lighthouse version before quoting them. [S4]
- Field data is the last 28 days of real-user data; lab data is one
  simulated load. Lab shows causes, field shows truth. [S5]

## Budget to set on every build

Write the budget into the `landing-page-build` before coding. These
numbers are starting points for a paid landing page on mobile
[judgment]; a store template needs more.

| Item | Landing page | Store page |
|------|--------------|------------|
| HTML (compressed) | 30 KB | 80 KB |
| CSS (compressed) | 30 KB | 80 KB |
| JavaScript (compressed) | 100 KB | 300 KB |
| Hero image | 100 KB | 150 KB |
| Fonts | 60 KB | 100 KB |
| Third-party requests | 5 | 12 |
| Total transfer | 500 KB | 1.5 MB |

The public starting point for the critical path is under 170 KB of
compressed, minified resources, written for a 3G baseline; treat it as
a floor to beat, not a target. [S41]

If a table row is cut off by your reader, read each row as
"item: landing page figure, store page figure".

## How to use

1. Write the budget in the build file's "Performance" section.
2. Build to it. After each major addition, measure with a throttled
   mobile profile; done when no line is over budget.
3. If a stakeholder asks for something that breaks the budget (video
   background, chat widget, three pixels), show the cost in
   milliseconds and ask which item to drop. Never silently exceed.
4. Re-measure in field data after two weeks of traffic; the lab number
   is a forecast.

## When the standard move is wrong

- Lab score 95 but field LCP poor: real users on slow mobile networks
  or far from the server. Check time to first byte and server
  location first. [S3]
- Field data missing: low-traffic URLs fall back to origin-level
  data and may show none; use lab data plus `packages/web-capture` phone runs
  (emulated,
  not a real handset; say so). [S5]
- Chasing the 100 score: stop at all three vitals good plus the
  business metrics steady. Extra points cost build time, not revenue.
  [judgment]

## Worked mini-example

Sahaab Skin Clinic booking page on a phone (fixture figures): about
2.6 MB, of which a 1.9 MB hero photo, 180 KB of fonts and a 160 KB chat
widget, so 360 KB of everything else; largest paint 4.6 s and layout
shift 0.18 in the lab. Against the 500 KB budget it is about 2,100 KB
over. Actions: hero to a 480-wide AVIF with JPEG fallback (about 60 KB),
one subset font pair at two weights (about 54 KB), chat widget replaced
with a WhatsApp link (about 1 KB), image dimensions set to stop the
shift. Result: 360 + 60 + 54 + 1 = 475 KB, inside the budget;
confirm largest paint and layout shift by measuring, as the targets are
2.5 s and 0.1. The reduced sizes are estimates. [judgment]

## Failure modes

- Budget measured on desktop broadband. Always throttle.
- Third parties added after sign-off by tag manager edits: re-measure
  after any tag change.
- Cache-busting forgotten, so repeat visits download everything: see
  [caching](media-and-fonts.md).
