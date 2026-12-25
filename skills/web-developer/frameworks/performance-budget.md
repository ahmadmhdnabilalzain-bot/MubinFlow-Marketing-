# Performance budget

Use when a page is specified, built or judged for weight and speed.
Skip the formal budget for a one-off internal page nobody reaches from
ads or search.

Verified: 2026-12-14 (vendor pages re-read the same day)

Map: for the thresholds, read from "What the thresholds are"; to set a
budget, "Budget to set on every build" and "Record the budget in the
build file"; to fix a slow LCP, "Spend the LCP budget by subpart";
for a rich page, "Where a rich 3D or motion page spends its budget".

## What the thresholds are

- Core Web Vitals "good": LCP 2.5 s or less, INP 200 ms or less, CLS
  0.1 or less, each at the 75th percentile of real page loads, mobile
  and desktop assessed separately. A page passes when all three do; that
  is our pass line too, on the throttled phone. 1 s unthrottled is a
  target for text and poster. There is no weight ceiling: every MB and KB
  figure here is an aim, and no file or page is refused for its size alone.
  What fails is what a visitor feels, or a file left unoptimised. [judgment]
  [S1][S2]
- LCP above 4.0 s is "poor". [S3] INP above 500 ms is "poor". [S2]
- Lighthouse weights (version 10 listing): total blocking time 30%,
  LCP 25%, CLS 25%, first contentful paint 10%, speed index 10%. The
  vendor page lists versions 10 and 8 only, so check the version of
  the tool you run before quoting them. Each metric becomes a 0 to
  100 score on a log-normal curve fitted to HTTP Archive data, so the
  last points cost far more than the first. [S4][S12304]
- Pass rule: all three vitals at the 75th percentile, mobile and
  desktop segmented. One failing vital fails the page. [S12300]
- Field data is the last 28 days of real-user data; lab data is one
  simulated load. Lab shows causes, field shows truth. [S5]

## Aims to set on every build

Write the budget into the `landing-page-build` before coding. These
numbers are starting points for booking, enquiry and buying pages
without 3D on mobile [judgment]; a store template needs more. A rich
page keeps its first view inside them and budgets the scene apart.

| Item | Landing page | Store page |
|------|--------------|------------|
| HTML (compressed) | 30 KB | 80 KB |
| CSS (compressed) | 30 KB | 80 KB |
| JavaScript, initial (compressed) | 100 KB | 300 KB |
| JavaScript, total after load | 250 KB | 600 KB |
| Video on the first screen | poster only | poster only |
| Total requests | 30 | 60 |
| Hero image | 100 KB | 150 KB |
| Fonts (WOFF2, one cap) | 150 KB | 150 KB |
| Third-party requests | 5 | 12 |
| Total transfer | 500 KB | 1.5 MB |

Page-level sum [judgment]: the weights of everything on a page add up;
the blocks on one page together stay inside the JavaScript rows above
(100 KB first, 250 KB in all), not each inside its own budget alone.

The public starting point for the critical path is under 170 KB of
compressed, minified resources, written for a 3G baseline; treat it as
a floor to beat, not a target. [S41]

The two JavaScript rows, the video row and the request row are
starting points [judgment]: initial is what runs before first input,
total is everything fetched once the page settles. Video plays only
after the first paint, from a poster, under its own byte aim (see
[video-led pages](video-led-pages.md)). Count requests in the network
panel of a throttled load; `site_check` timing and `site_look` weight
give the totals without a panel.

If a table row is cut off by your reader, read each row as
"item: landing page figure, store page figure".

## Record the budget in the build file

Open every budget with these lines, so a later reader can repeat it:

- Routes covered; one budget per route type, not one per site.
- Device class and network profile each figure was measured on, for
  example mid-range phone on a throttled mobile profile. State
  "emulated" when it is not a real handset. [judgment]
- Lab method (Lighthouse, WebPageTest results the client supplies, a
  `site_speed` read) and the field-monitoring method: which field
  source, which 28-day window, which URL or origin level. [S5]
- For each figure, three numbers: baseline (measured now), target
  (what the build must hit) and the escalation threshold (the figure
  at which you stop and hand to the operations-manager). [judgment]
- Exceptions: each names the user value, the measured cost and the
  fallback. No exception without all three. [judgment]
- Regression owner: an agent id, never a person, who re-measures
  before each handover, and after release on our own site only (4rz).

Before quoting any threshold, re-read the official Core Web Vitals
page; the metric set evolves, and the page defines "good" as the
recommended target at the 75th percentile, mobile and desktop
segmented. Quote it with the date you read it. [S1]

## Spend the LCP budget by subpart

An LCP of 2.5 s is four parts, and the vendor gives their healthy
shares: time to first byte about 40%, resource load delay under 10%,
resource load duration about 40%, element render delay under 10%.
Use the shares, not absolute milliseconds: they only mean something
against each other. [S12301]

| Part | Healthy share | If too large, change |
|------|---------------|----------------------|
| First byte | about 40% | cache at the edge, fewer redirects |
| Load delay | under 10% | image in the HTML, preload, priority |
| Load duration | about 40% | smaller file, modern format, CDN |
| Render delay | under 10% | no blocking script or font swap |

Rules that follow: never lazy-load the LCP image; put
`fetchpriority="high"` on one or two images at most; if the image is
only named in CSS or script, add a preload with the same priority;
lower the priority of off-screen carousel slides with
`fetchpriority="low"`. Check priority in DevTools after the change.
[S12301][S12305] Fixing one part can move the time to another part
without lowering LCP, so measure all four every time. [S12301]

## Where a rich 3D or motion page spends its budget

A configurator or scroll story may break the table above on purpose.
The rule is to break it in one named place and keep the rest. Spend
order [judgment]: first frame (HTML, CSS, poster image) inside the
landing budget; the 3D runtime, model and textures load after the
first paint, behind the poster; scroll or motion libraries load
when the section is near. The model rules are in
[3D asset rules](3d-asset-rules.md); the frame limits in
[scroll and frame budgets](scroll-and-frame-budgets.md). A rich
page is judged on the same three vitals: the poster must be the LCP
element so the heavy scene cannot become it. [judgment]

## How to use

1. Write the budget in the build file's "Performance" section.
2. Build to it. After each major addition, measure with a throttled
   mobile profile; done when no line is over budget.
3. If a stakeholder asks for something that breaks the budget (video
   background, chat widget, three pixels), show the cost in
   milliseconds and ask which third-party item to drop; motion and depth
   are optimised, never dropped (4xp). Never silently exceed.
4. The lab number is a forecast. Re-measure in field data after two
   weeks on our own site; on a client's, hand them the method (4rz).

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

## Choosing

- **Landing-page budget** (30/30/100 KB columns above): paid or
  search landing pages, one job, mobile first. Does not fit a store
  or a configurator; there use the store column and a second budget
  for the lazy scene.
- **Store column**: catalogue, cart and checkout templates where the
  theme and apps add weight. Near alternative: trim apps first; a
  bigger budget hides a slow app.
- **Rich-page budget** (first-frame budget plus lazy scene budget):
  3D, configurator or scroll-story pages whose brief is the
  experience. Does not fit a page whose goal is a form fill; a
  poster and a video are enough there.
- **No budget, field data only**: a page nobody reaches from search
  or ads. Never for anything a client pays to promote.
- Decide by the brief's job: enquiry or booking gets the landing
  budget; browse and buy gets the store budget; show and persuade
  gets the rich budget. [judgment]

## Failure modes

- Budget measured on desktop broadband. Always throttle.
- Third parties added after sign-off by tag manager edits: re-measure
  after any tag change.
- Lab 95 and field poor: the lab ran a fast network. Throttle, and
  read the subpart that is large before touching anything. [S12301]
- Lazy-loading every image including the hero: raises load delay.
- Priority set high on six images, so none is first. [S12301]
- Cache-busting forgotten, so repeat visits download everything: see
  [caching](media-and-fonts.md).
