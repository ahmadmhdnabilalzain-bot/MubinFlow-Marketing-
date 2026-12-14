# Teardown of 41 current award-class and flagship sites

Verified: 2026-12-13. Unit W3 (`LEDGER.md` 4gv). Technique study only:
nothing of any site (code, shaders, models, pictures, copy, brand) is
copied here, and nothing here is a plan to reproduce a named site's
look. Our client sites are original and UAE-only in their examples.

This extends, and does not repeat, the earlier studies in
[site-teardown](../site-teardown/ts1.md) (20 sites, December 2026) and
the library's [award techniques](
../../../skills/web-developer/frameworks/award-techniques.md). The 41
sites here are different from those, picked from 2025 to 2026 award
winners and nominees [S700][S702], studio showcases, trending tech,
automotive, and food and hospitality sites.

## Files

- [studios.md](studios.md): 11 studios and portfolios.
- [showcase-3d.md](showcase-3d.md): 6 award-style 3D sites.
- [tech.md](tech.md): 9 technology products.
- [automotive.md](automotive.md): 10 car makers and one configurator.
- [food-hospitality.md](food-hospitality.md): 5 food, hotel, consumer.
- [findings.md](findings.md): what recurs, with the numbers.
- [libraries-seen.md](libraries-seen.md): library counts and licences.

## Method

Each page was opened with the pre-installed Playwright and Chromium
[S718][S719][S724]:

1. Desktop 1440 by 900 at pixel ratio 1, and an iPhone 13 emulation.
   No network or CPU throttling. One page load, four seconds of
   waiting, then a 14-step scroll to the bottom, 350 ms a step.
2. An init script before any page code recorded paint, largest
   contentful paint, layout shift, long tasks and every canvas
   context asked for. A DevTools session counted bytes on the wire
   per resource type.
3. Every script response was searched for library signatures with
   [detect-stack](../../../skills/web-developer/scripts/detect-stack.mjs).
   A hit in minified code shows a library is in the file, not that
   every path runs.
4. If a button read like "enter", "start" or "accept", it was clicked
   once; some sites would not take the click. Nothing else was
   clicked, no form was filled, no login was used.
5. A second desktop context with `prefers-reduced-motion: reduce`
   counted web animations still running.
6. A plain HTTP fetch of the home page read the server HTML for
   headings, language and Arabic alternates.

## Limits (read before quoting any number)

- Graphics ran in software (SwiftShader) on a shared four-core
  container. Frame rate on any page with a WebGL or WebGPU canvas is
  therefore not reported. Frame rate on other pages is indicative.
- Largest contentful paint does not count a WebGL canvas [S717]. A
  3D site can report a fast LCP while its scene is not up, or no LCP
  at all (two sites here).
- Bytes are on the wire (compressed), for the load plus the scroll.
  Lazy content that the 14-step scroll did not reach is not counted.
- One run per mode. A repeat of the same site moved LCP by seconds
  (one studio went from 7.8 s to 0.6 s between two runs), so read LCP
  in bands, not digits.
- Loaders, enter gates and consent layers decided what was seen.
  Eleven candidates were dropped because they blocked the browser, gave
  an error or timed out: jesko-jets.com, lovable.dev, openai.com,
  bugatti.com, tesla.com, bmw.com, oreoid.com, tylko.com, the Fender
  Mod Shop, crav-burgers.com and vitalenta.com. The 41 here loaded.
  The phone profile of noma.dk got a block page (status 403).
- A raw fetch got 403 from two car makers while the browser loaded
  them: those two HTML checks are marked not read.
- Home or landing pages only, one load each. The sites' robots files
  were not read; no other path was requested. A configurator behind a
  click was not opened.
- Screenshots stayed in the scratch folder; none is committed.

## How to read one record

Kind; what it does; libraries seen; how it loads; speed on desktop
and on the phone profile; reduced motion; what makes it stand out.
Facts that come from a source other than our own probe carry its tag.

## Not done

No field data (real-user numbers) exists for these sites here. No
claim is made about their rankings, conversion or any award beyond
what a cited page says.
