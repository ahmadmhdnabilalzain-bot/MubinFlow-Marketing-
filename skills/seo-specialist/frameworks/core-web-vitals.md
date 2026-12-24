# Framework: Core Web Vitals

Verified: 2026-12-14.

Use when: a client asks about speed, or an audit shows slow templates.
Not for: arguing that speed alone will lift rankings; it will not.

## The three metrics and thresholds

- LCP (largest contentful paint, loading): good at 2.5 seconds or
  less. [S17025][S17032]
- INP (interaction to next paint, responsiveness): good at 200
  milliseconds or less; poor above 500 milliseconds. [S17025][S17026][S17029]
- CLS (cumulative layout shift, visual stability): good at 0.1 or less;
  poor above 0.25. [S17025][S17026][S17031]
- Poor LCP is above 4 seconds; good, needs improvement and poor bands
  are LCP 2.5 s and 4 s, INP 200 ms and 500 ms, CLS 0.1 and 0.25
  [S17026].
- A page group passes only when the 75th percentile of real visits meets
  the "good" target for all three metrics. [S17025][S17026]
- FID is retired: INP replaced it, and FID support ended on 9 September
  2024. Do not report FID. [S17025][S17030]

## What speed does for ranking

Google says there is no single page-experience signal [S17028]; its ranking
systems use many signals that align with page experience, and good
scores do not guarantee top rankings. Treat Core Web Vitals as a
tie-breaker and a conversion lever, not as a rankings plan. [S17025]
Chasing a perfect lab score purely for SEO may not be the best use of
time, so fix the worst template first and stop when it passes. [judgment]

## Field data first, lab data second

- Field data: the Search Console report (status per URL group and per device,
  taken from the worst metric; a group appears only with enough data for LCP and
  CLS; fixes are checked in a 28-day monitoring session) and the CrUX API (p75
  and a three-bin histogram per metric). [S17026][S17027]
- Lab data: Lighthouse and PageSpeed Insights lab runs show causes but
  cannot measure INP, as no user input occurs; total blocking time is
  the lab proxy and is not itself a Core Web Vital. [S17025]
- When a URL group has no field data (low traffic), report "insufficient
  data" and use lab results for diagnosis only.

## Diagnosis order (stop at the first cause that explains it)

1. LCP slow: find the LCP element (usually a hero image or heading).
   Check server response time, render-blocking CSS and scripts, image
   size and format, and whether the hero image is lazy-loaded (it must
   not be). Preload the hero image. [judgment]
2. CLS high: find shifting elements; set width and height on images
   and embeds, reserve space for banners, consent bars and late-loading
   fonts. Cookie banners are a frequent cause on UAE sites.
3. INP poor: find long tasks; cut third-party tags (chat widgets, tag
   manager clutter, review widgets), split heavy scripts, defer
   non-critical code.

## LCP broken into four parts (web.dev, read 2026-12-14)

Every LCP time is the sum of four parts with no gap [S12204]:

- Time to first byte, about 40%: fix redirects, cache, hosting region.
- Resource load delay, under 10%: `fetchpriority=high`, preload, never
  lazy-load the hero.
- Resource load duration, about 40%: image format, size, CDN.
- Element render delay, under 10%: blocking CSS and scripts, client
  rendering.

Read the shares relative to each other, not as seconds; web.dev warns
against turning them into absolute times, and that shrinking one part
can move time into another (a smaller image can lengthen render
delay) [S12204]. Method: record the four parts for the worst template
in DevTools or CrUX, fix the part furthest above its share, re-record.
A high time to first byte alone can make 2.5 s impossible [S12204].

## INP broken into three parts

An interaction is input delay (main thread busy), processing (the
event handlers) and presentation delay (until the next frame paints)
[S12205]. Fixes by part: cut long tasks and load-time script work for
input delay; yield to the main thread and defer non-visual work for
processing; shrink the DOM, use `content-visibility` and avoid layout
thrashing for presentation delay [S12205]. A tag-manager chat or review
widget is the usual input-delay source on UAE retail sites
[judgment].

## Choosing

- Brief: "our Search Console report says poor". Pick the template
  group, not the URL; fix the worst of LCP, CLS, INP there. Why not a
  site-wide score push: the report groups by template.
- Brief: "improve LCP on the home page". Four-part breakdown; if
  time to first byte is the largest, talk to hosting and CDN before
  touching images.
- Brief: "INP is poor on checkout". Trace the interaction; remove
  third-party scripts first, then yield in handlers. Why not a
  rewrite: most cases are tags.
- Brief: low-traffic site, "insufficient data". Use lab only to find
  causes; report no pass or fail until field data exists.
- Brief: "will this lift rankings". Say Google treats vitals as one
  of many signals; justify spend by conversion [S17025].

## Reading vitals in one visit with our own tool

`packages/site-look` holds `marketingReadVitals` (runs in the page:
largest contentful paint, layout shift and first byte, read from the
browser's own observers) and `marketingVitalsBands` (good, needs work
or poor, cut at the thresholds above and 800 ms and 1,800 ms for the
first byte). It is a lab reading of one visit on a phone-size window.
It shows causes and lets two sites be compared on one machine in one
hour. It is not field data, and it does not say a page passes: only
the Search Console field status says that. [judgment]

## UAE notes

Visitors are mostly on mobile and on strong networks [judgment], but
the test
profile for lab runs should still be a mid-range phone; WhatsApp and
call buttons loaded through scripts are a common INP cost. Hosting in
the region lowers server response time for UAE users; see [UAE](../uae.md).

## Worked mini-example

Sahaab Skin Clinic (WordPress, slow on mobile). The booking page on a
phone weighs about 2.6 MB: a 1.9 MB hero photo, 180 KB of fonts and a
160 KB chat widget. In a lab test the largest element paints at 4.6
seconds and layout shift is 0.18. Lab figures show causes; they are not
the field pass or fail. Change set: serve the hero as a sized,
compressed responsive image, preload it, reserve a fixed-height slot
for the widget, cut the font files. Target: field LCP at or below 2.5 s
and CLS at or below 0.1; report "pass" only when the Search Console
status changes, since the 28-day window lags the fix. The page weight
budget belongs to the web-developer pack (its performance-budget file);
the SEO specialist states the target and the developer sets the budget.
