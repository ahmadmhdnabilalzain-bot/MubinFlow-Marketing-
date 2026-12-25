# Playbook: improve Core Web Vitals

Verified: 2026-12-14

Map: for the steps, read from "Steps"; for a lab and field
mismatch, "Field gaps"; for one vital, "LCP", "INP" or "CLS"; for
the render order, "Critical path in four lines".

**Trigger**: a field report shows a vital outside "good", a client
complains of slowness (Sahaab's mobile site), or an ad page's bounce is high.
**Inputs**: URL list, analytics, field data (Search Console, PageSpeed
Insights), the client's host settings as they report them (we take no
hosting access, 4qt), the latest
`optimisation-plan` when it names pages to speed up, `cro-audit`
when a page's conversion is the reason.
**Output**: before and after measurements and a change list, in the
`qa-report` or a change log.

## Targets

LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less at the 75th
percentile of real visits, mobile and desktop separately. [S1][S2] That
is Google's floor and our throttled pass line; our target is LCP within
1 s unthrottled. No whole-page weight ceiling: plain booking and buying
pages without 3D keep the landing and store budgets. [judgment] Search
Console's report uses real-user data and lets you start a 28-day
validation after a fix. [S145]

Lab tools: Lighthouse and the DevTools Performance panel run here;
WebPageTest is a second lab tool the agent may cite but cannot run,
so read results the client or platform supplies and label them lab
([tools](../tools.md)). A lab score is evidence, not a verdict.

## Critical path in four lines

HTML becomes the DOM; CSS becomes the CSSOM; the two make the render
tree; then layout, paint and composite. CSS blocks rendering and
scripts can block parsing, so the first screen needs little of both.
A larger DOM slows every later step. [S45900] Lazy-load what the
first screen does not need, but never the LCP image. [S45901][S12301]
Runtime upkeep (listeners, re-renders, layers) is in
[runtime hygiene](../frameworks/scroll-and-frame-budgets.md).

## Steps

1. **Measure field first.** PageSpeed Insights shows 28 days of real-user
   data for the URL, falling back to the whole origin if it has too few
   visits. [S5] Done when you have each vital for mobile with its
   band, and know whether it is URL or origin data.
2. **Measure lab.** Run a throttled mobile load and record the LCP
   element, the main-thread blocking, the layout shifts and the largest
   requests. Done when you can name the LCP element.
3. **Pick the weakest vital** and use its decision list below. Do one
   change at a time; re-measure each. Done when the change moves the
   lab number.
4. **Ship, then wait.** Field data lags 28 days; on our own site check
   Search Console's validation, on a client's tell them to (4rz). Done when the
   report reaches "good" or you have a reason.

## Field gaps

When lab and field disagree, or two field sets disagree:

1. **Mark every claim about what a field dataset covers as
   unverified** (which browsers, whether in-app views are in or out,
   origin or page level) until you have read that dataset's own
   documentation. Write `[unverified]` and the document still to read.
2. **State the gap as numbers**: lab, field, the percentile and the
   device class of each.
3. **List the causes that could explain it** (device mix, network,
   cache state, in-app views, a template the lab never loads, a
   third-party script) and give none a share yet.
4. **Name one test that tells them apart** before assigning a share:
   an enquiry-based measure (ask the visitors who complained which app
   they opened the link in, from the enquiry form's source field) or a
   split measure (the same page timed by a script on two groups, such
   as in-app and regular browsers). Done when the test, its sample and
   the day the answer arrives are written.

Invented case: Hayat Dental's page shows lab LCP 2.0 s and field 3.1 s.
The analyst says in-app views are excluded from the field set. That is
unverified: the Chrome report's documentation is still to be read. Causes:
slow phones, cold caches, in-app views. Test: add the opening app to the
enquiry form for 14 days and time LCP for two groups. No share is split
before that.

## Plan the largest share

A reported figure is not a plan. After a field figure, rank its
sub-parts by share and act on the largest:

1. List the sub-parts of the metric (LCP: first byte, load delay, load
   time, render delay) with seconds and percent of the total.
2. Name the first fix for the largest part, with its owner and a
   measure that proves it. Done when the fix names one change and one
   number that should move.
3. The page-level data request is the second step, not the only one:
   it tells you which pages carry the part, and the fix does not wait
   for it.
4. Give the client something to approve: the first fix, its cost line
   and the re-test date.

Invented case: origin LCP 3.0 s = first byte 1.2, load delay 0.2, load
time 1.0, render delay 0.6. First byte is 40%: first fix is edge caching
of the HTML with a Dubai location, measured by first byte under 0.6 s
in field data from UAE visitors. Second: ask for page-level data for the three
templates. Third in rank: load time, an image-size pass.

## LCP

LCP splits into server response (time to first byte), resource load
delay, load time and render delay; the guidance targets about 40% for
first byte, under 10% for load delay, about 40% for load time and
under 10% for render delay. [S3] Find the largest part first.
- Slow first byte: caching, a CDN with a Dubai location [S39], a faster
  PHP version (8.3+ is recommended on WordPress) [S22], database and
  plugin cost.
- Load delay: the LCP image is not in the initial HTML, or is lazy
  loaded. Make it discoverable; never lazy-load it; add
  `fetchpriority="high"` to one or two images only. [S3][S37]
- Load time: resize and compress; AVIF or WebP with fallback. [S38][S7]
- Render delay: blocking CSS or JavaScript and font blocking. Use
  `font-display`. [S8][S9]

### A target of about 1.2 s, worked

The field good line is 2.5 s; 1.2 s is a stricter target a client or
ad lead sets. Ask: lab on a throttled profile, or field at the 75th
percentile? Write which. Method: split the target by the four shares,
turn load time into bytes, then check the page against each part.

Invented page: a booking landing page, target 1.2 s on the throttled
profile (here 1.6 Mbit/s and 150 ms round trip, the profile in use;
write yours).

| Part | Share | Seconds | What it needs |
|---|---|---|---|
| First byte | 40% | 0.48 | cached HTML at the edge; one hop |
| Load delay | 10% | 0.12 | hero in the HTML, preloaded |
| Load time | 40% | 0.48 | bytes = 1.6 Mbit/s x 0.48 s = 96 KB |
| Render delay | 10% | 0.12 | no blocking script, font swap |

The 96 KB is for the whole first load of the hero's dependencies
after the round trip, so aim for a hero of about 60 KB (AVIF, sized
to the slot), two subsetted font files (aim 30 KB each), and inline critical
CSS. If a part misses, move the saving to it from another part and
re-test. Done when the lab run shows the four parts and the sum is
1.2 s or less on three runs; field data comes later. [judgment]

## INP

INP is good at 200 ms or less and poor above 500 ms, at the 75th
percentile. [S2][S12300] One interaction is three parts, so name the
part before any fix: input delay (the main thread is busy when the
tap lands), processing duration (the handlers run) and presentation
delay (the browser then has to draw the next frame). [S12302]

Input delay: the main thread is busy when the tap lands (script
parse and run at load, timers, overlapping taps). First fix: defer
and split scripts, remove tags.

Processing duration: one handler does everything. First fix: run
only the visual update, defer the rest.

Presentation delay: a huge DOM or heavy layout. First fix:
`content-visibility: auto` on off-screen blocks, shrink the DOM.

- Find the slow interaction first: click the real controls (menu,
  accordion, filter, form) with the performance panel recording, then
  read the three parts of the worst one. Done when one interaction
  and one part are named.
- Yield between steps of a long handler so the browser can paint,
  and run the code that shows the result first, everything else
  after the next frame. [S12302]
- Remove or defer third-party scripts; tag managers loading many
  tags are a common cause. [judgment]
- Trap: yielding everywhere "to be safe" splits work that must stay
  together, such as a cart total and its label. Yield after the
  visual update, not before it. [judgment]
- Trap: a low INP in the lab. The lab does not tap; only field data
  or a scripted interaction run shows it. Say which you used.

## CLS

- Set `width` and `height` or `aspect-ratio` on every image, embed
  and ad slot. [S6][S12303]
- Reserve space for banners (consent, offers) and late content with a
  `min-height`, so nothing is pushed down after load. When the late
  item has no fixed size, reserve the most likely size and accept
  some blank space: a gap costs less than a shift. [S12303]
- Font swap shifts: size-adjusted fallback (`size-adjust`) or
  `font-display: optional` for non-critical text. [S8][S12303]
- Animate with `transform`, never by changing `top`, `height` or
  `margin`, which move neighbours and count as shifts. [S12303]
- Keep pages eligible for the back-forward cache, so a return
  visit restores the page with no shifts. [S12303]
- A 3D or scroll-story page: the canvas gets a fixed ratio box from
  the first paint, with the poster inside it, so scene start-up
  never shifts text. [judgment]

## Choosing

- **Fix the largest LCP part first** when LCP is the failing vital:
  it moves the number most for one change. Near alternative: a new
  image format on its own; wrong when load delay or first byte is
  the large part, since a smaller file starts no sooner.
- **INP work before LCP work** when LCP is already good and the
  brief is a store, a filter or a configurator, where taps are the
  experience. Wrong for a static landing page: no taps, no INP.
- **CLS work first** when a banner, late font or ad slot is visible
  in the video of the load; it is usually the cheapest of the three.
- **Edge caching versus image work** for a distant origin: choose
  caching when first byte is over about 40% of LCP; choose images
  when load duration is. Never both in one release: you cannot tell
  which moved the number.
- **Field first, lab second** for a page with traffic; **lab only**
  for a page not yet live, and say so in the report.

## Typical gains per step

Ranges seen on marketing pages; measure, do not promise. [judgment]
- Hero as discoverable, non-lazy, right-sized AVIF: LCP down 0.5 to
  1.5 s on mobile when the hero was the LCP element.
- Font cut (two weights, subset, `font-display`): 0.1 to 0.4 s off LCP
  and most text-swap shift; saves 50 to 150 KB for Arabic pairs.
- Tag audit (remove or defer unused tags): INP down 50 to 150 ms and
  0.2 to 0.8 s less blocking time on a page with 10 or more tags.
- Reserve space for banners and images: CLS from above 0.25 to under
  0.1 in most cases.
- Dubai-location CDN and page caching: first byte down 200 to 600 ms
  for UAE visitors against a distant origin.

## Decision rules

- Stop when all three are "good" and the business metric (conversion
  rate, cost per lead) is steady or better. [judgment]
- If a client-required script blocks the target, show its cost in
  milliseconds and let the operations-manager decide.
- To measure in a sandbox, and to compute contrast ratios, follow
  [measure in a sandbox](measure-in-sandbox.md).
- Do not chase Lighthouse points: its weights favour blocking time,
  LCP and CLS (30%, 25%, 25% in version 10). [S4]

## Failure modes

- Fixing the lab test page while field users hit a different template.
- A speed plugin that combines scripts and breaks the form or tracking:
  retest tracking after any optimisation.
- Cache without invalidation: price changes not showing.
- Image compression so heavy that clinic photos look poor: agree a
  quality floor with the graphic-designer.

## Effort

Typical WordPress page: half a day to two days. Store theme with apps:
a day or more, mostly app removal and image work. [judgment]
