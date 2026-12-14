# What recurs across the 41 sites, with the numbers

Verified: 2026-12-13. Numbers are from our own probe [S724]; method and
limits are in [the index](index.md). `[judgment]` marks my reading.
Each finding ends with the method file that turns it into practice.

## 1. The award recipe is one stack, used five times

Five sites (IVRESS, Hubtown, Sleep Well Creatives, Primland and the
studio Immersive Garden) carry all of: Three.js, GSAP with
ScrollTrigger, Lenis smooth scroll, and Draco, KTX2 and Meshopt
decoders in their script text. Oryzo carries Three.js, GSAP and Rive
without Lenis. Three.js with GSAP appears on 11 of 41 sites; Three.js
with Lenis on 6. React Three Fiber is on 3 (basement.studio,
14islands, Spline's own site). Theatre.js is on 2 (Hubtown, Primland,
both Nuxt). Rive is on 2 (Oryzo, Figma). Next.js is on 15, Astro on
4, Nuxt on 3, Webflow's runtime on 2.
Method: [recurring stacks](
../../../skills/web-developer/library/w3/recurring-stacks-by-site-kind.md).

## 2. Weight: award recognition did not need a light page

Median desktop weight by kind (MB, lowest to highest in brackets):

- Studios and portfolios, 11: 8.6 (1.0 to 26.4).
- Award-style 3D showcases, 6: 22.8 (5.9 to 43.7).
- Technology products, 9: 7.2 (2.8 to 80.6).
- Automotive, 10: 15.9 (3.7 to 62.4).
- Food, hospitality and consumer, 5: 21.0 (11.9 to 29.4).

Of 41 sites: 6 under 5 MB, 17 from 5 to 15, 12 from 15 to 30, 6 over
30. The lightest are darkroom.engineering (1.0), makemepulse (1.7),
anthropic.com (2.8), spline.design (2.9), obys.agency (3.0) and
polestar.com (3.7). The heaviest are runwayml.com (80.6), ferrari.com
(62.4), sleep-well-creatives.com (43.7), figma.com (38.6), Nike By You
(37.6) and lucidmotors.com (30.8). Median script weight is 1.5 MB and
median font weight 0.16 MB. Our own budgets in
[3D asset rules](../../../skills/web-developer/frameworks/3d-asset-rules.md)
(model 1.5 MB, textures 4 MB) are far stricter than five of the six
award-style sites, each of which ships a single 3D, texture or splat
file of 2 MB or more (up to 14 MB).
Method: [weight ledger](
../../../skills/web-developer/library/w3/weight-ledger-from-teardowns.md).

## 3. Compression tools in the bundle do not make a light page

Draco is in 11 sites' scripts, KTX2 and Meshopt in 8 each. Yet Lacoste's
game sends 17 MB as two PNG textures (10.0 and 7.3 MB), Primland two
seasonal KTX2 maps of about 10 MB each, Hubtown an 8.1 MB glb, and on
the phone profile IVRESS pulled 67 MB, 41 MB of it five scene glb
files. Compressed means smaller than raw, not small. [judgment]

## 4. A phone is not sent less by default

Median phone bytes were 0.97 of desktop bytes. Of 41 sites, 19 sent the
phone at least 10 per cent less, 12 about the same, 10 more. More:
IVRESS (5.9 to 67.0 MB; the desktop run never started its renderer),
liquiddeath.com (13.2 to 31.4), hellomonday.com (12.0 to 21.8),
polestar.com (3.7 to 7.0), darkroom (1.0 to 4.3). Far less: Ferrari
(62.4 to 9.9), Nothing (21.0 to 3.9), 14islands (14.6 to 3.3),
Dogstudio (8.6 to 2.3), Primland (28.4 to 13.2). A phone budget is
set and tested; it does not follow from responsive CSS.

## 5. LCP cannot see the scene

Two canvas-led sites (Bruno Simon, Lacoste) reported no LCP at all;
the metric does not count a canvas [S717]. Hubtown reported 0.36 s
while its scene was still loading. In the lab, 22 of 39 sites with an
LCP were at 2.5 s or better; 12 were over 4 s (software graphics
inflates the 3D ones). Pair LCP with our own "first scene frame" mark.
Method: [weight ledger](
../../../skills/web-developer/library/w3/weight-ledger-from-teardowns.md).

## 6. Layout shift is common on big brands

Six sites shifted more than 0.1 in the lab: Hubtown 0.48, Cursor 0.56,
Lucid 0.45, McLaren 0.26, Rivian 1.14, Oatly 0.71. The cause was not
isolated per site; consent cards, late heroes and swapped fonts are
the usual suspects. Reserve the space.

## 7. The first screen is rarely clean

Of 35 first screens I looked at after about four seconds, 15 had a
consent card, a newsletter pop-up or a region question over the page
(Dogstudio, McLaren, Polestar, Rivian, Lamborghini, Runway, Webflow,
Cursor, Liquid Death, Oatly, Noma, Mandarin Oriental, Nothing,
Porsche and makemepulse). At least 7 more sat on a loader or an enter gate
(IVRESS, Sleep Well, Immersive Garden, obys, Primland, Hubtown,
Ferrari). Method: [first frame and gates](
../../../skills/web-developer/library/w3/first-frame-and-gates.md).

## 8. Automotive leads with film, not 3D

Of the 10 automotive pages, one (Rimac) asked for a WebGL context on its
home page; the others lead with video or photography (Lucid 20.4 MB of
media, McLaren 11.0, Rimac 9.5, Rivian 8.0). The real-time car lives in
a configurator: McLaren renders in the browser, Ferrari streams from a
remote engine, Porsche and Tesla swap images, Nike uses Babylon.js
[S701]. Method: [showroom and configurator choices](
../../../skills/web-developer/library/w3/showroom-and-configurator-choices.md).

## 9. Food and hospitality sell with a photograph and a button

None of the 5 food and hospitality sites asked for a WebGL context.
Noma opens on one photograph and "Book a table"; Mandarin Oriental on a
video and an icon row. A practitioner write-up for restaurant sites
puts the booking path in the first bytes and caps the pixel ratio
[S704]. Method: [food and hospitality 3D](
../../../skills/web-developer/library/w3/food-and-hospitality-3d.md).

## 10. Arabic is almost absent

The server HTML declares Arabic alternates on 4 of 41 sites (Polestar,
which also sets right-to-left, Notion, Nothing, Mandarin Oriental).
None of the 11 studios and none of the 6 3D showcases does. For UAE
clients a first-class Arabic build is a differentiator, not a
formality. Method: [bilingual and crawlable rich sites](
../../../skills/web-developer/library/w3/bilingual-and-crawlable-rich-sites.md).

## 11. Crawlable content is the exception among the 3D sites

Two sites sent a bare shell: resn.co.nz (4 KB, no h1) and cars.mclaren.com
(12 KB, no h1). In the rendered DOM 33 of 41 had an h1, and 24 had
JSON-LD. Two (resn, sleep-well-creatives.com) had no `lang` on the
html element.

## 12. Third-party runtimes are single points of failure

Oryzo loads its Rive runtime wasm from a public CDN at a pinned
version. Spline's own runtime logged an error that a scene was exported for
WebGPU only and the browser had no adapter. Three.js
decoder and transcoder folders are empty until the page sets them
[S721][S722], so they can and should be self-hosted.

## 13. Reduced motion is half-done

With the setting on, 21 of 40 sites we could read ended with no running
web animation; IVRESS (125), Notion (49), basement.studio (38) and
Framer (25) still ran more than 10. Script and canvas loops are not
counted here, so this is a floor.

## 14. What the ideas were `[judgment]`

One object with weight (Oryzo); a verb (Bruno Simon's drive, Lacoste's
brick-breaker); a toggle (basement.studio's human and machine); one
type voice and one colour (darkroom); a place that changes with the
seasons (Primland); product UI as hero (Framer, Spline, Figma); a
photograph and a reservation (Noma). The tools were secondary, which is
the first rule of [award techniques](
../../../skills/web-developer/frameworks/award-techniques.md).
