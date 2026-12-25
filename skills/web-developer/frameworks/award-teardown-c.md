# Award-level sites, part C: eight sites loaded in the browser

Use after [part A](award-teardown-a.md) and [part B](award-teardown-b.md).
These were loaded once on desktop (1440 by 900) and once on a phone
size (390 by 844) in the real browser, after the site's robots file
was read. The build machine has no graphics card, so frame rates and
load times are not recorded; sizes and counts are. [S232] [S236]
[S237] Technique only; nothing is copied.

The sites came from three galleries: Made in Webflow's 3D animation
list, where fifteen showcase sites each link a live address [S235]; the
Dribbble 3D website tag, which lists studios and concept shots rather
than live sites, so it pointed to the studios' own pages [S234]; and
PeachWeb, whose gallery is a scene with no list of sites [S232].
Awwwards, Refs.gallery and Landing Love could not be read. [S238]

Verified: 2026-12-11

## 19. PeachWeb: a no-code 3D builder on its own site

- Seen: a hero scene of a fish over dunes and glass spheres, a lower
  navigation, a "scroll down and dive in" prompt. One canvas, a 2.3 MB
  glb model, 3 MB of images, 7.7 MB in all on first load, Next.js.
  [S232]
- Idea: the page is a world you move through, and the product is the
  proof. Honest note: 7.7 MB breaks our 3 MB first-view budget (the
  scene may load after, under its own budget). [judgment]
- Open build: R3F scene, Draco or meshopt, KTX2 textures, lazy after a
  poster ([3D assets](3d-asset-rules.md)); the scene tells the story
  with the words kept in HTML.
- Mobile: the canvas stays on a phone and the page did not scroll
  sideways at 390 px; on desktop it did. [S232]
- Arabic: no `dir` or Arabic page seen. [S232]

## 20. Zajno's own home: video as the whole page

- Seen: one canvas and twelve videos, 65 MB on first load, 57 MB of
  it video; a dark block, then a rendered lens exploded into layers.
  [S233]
- Lesson: the image is superb and the weight is a refusal under our
  budget. The same effect as a poster, a 1.5 MB loop and a lazy
  upgrade meets both. [judgment]

## 21. Iridescent.AI: type behind a 3D object

- Seen: a black page, a chrome ring that turns, giant moving words
  passing behind it, mono type, a clear buy button. 435 KB in all,
  Spline and Lenis in the network list, one canvas. [S236]
- Idea: one object, one line of type, one action. Nothing else.
- Open build: three.js or R3F with a baked env map; type as DOM text
  moved by Motion; the camera reads native scroll. [S212]
- Weight: a pattern to copy in method: under 0.5 MB with a live 3D
  object because the model is small and the scene is one.
- Detail: the page states plainly that it is a fictional product.

## 22. FantomUI: 3D made offline, played light

- Seen: a dark gradient page with a pill email form, a footer line
  naming Blender, Webflow and LottieFiles as the tools. No canvas,
  276 KB, Lenis and Lottie in the network list. [S236]
- Idea: the 3D look is rendered in Blender and played as animation
  files, so the page is light and the look is rich.
- Open build: Blender render, dotLottie or an AV1 loop with poster,
  CSS scroll scene. This is the default route for a client who wants
  "3D" on a small budget. [judgment]

## 23. T.Ricks: glass and gradient hero

- Seen: a violet page, a glass card over a gradient form, a 1.8 MB
  video and one canvas, 2 MB in all, grain texture, a spaced display
  face. [S236]
- Open build: CSS `backdrop-filter` for glass, a short video for the
  form, grain as a small tiled PNG. Check contrast on the blur.
- Detail: reduced-motion rules were not seen in the CSS we could read.

## 24. Flowboard: mono type and a Spline object

- Seen: Spline and Lottie in the network list, 418 KB, two mono faces
  (a pixel face and a sans mono), a stacked product story. [S236]
- Open build: the same story with one R3F object and short film-model loops
  (5bd).

## 25. Web Elements 3D: a library page

- Seen: one canvas, Astro in the network list, 2.7 MB; the page
  scrolled sideways at 390 px. [S236]
- Lesson: a good 3D idea that fails the phone check does not pass.

## 26. Phenomenon Studio: the contrast page

- Seen: a long, clean studio page: big headline, case cards on
  laptop mockups, sticky sections, 3.1 MB, three reduced-motion rules
  in its CSS. It scrolled sideways at desktop width. [S237]
- Lesson: restraint also reaches the level; one sideways scroll costs
  the craft line. [judgment]

## What the set shows

- Of the 14 pages that loaded, 4 scrolled sideways at 390 px
  (ad-flipcards, web-elements, webflow-samples, finx) and 1 did at
  desktop width. None set `dir`, none had an Arabic page or `hreflang`,
  and 13 had no reduced-motion rule in the CSS we could read (script
  may still handle it). One load each, so a sample, not a census.
  [S232] [S236] [S237]
- The sites reach the level by idea and craft, and most miss on the
  floor: phone width, reduced motion, Arabic, weight. The standard
  closes that gap: level with the work on lines 1 to 5, above it on
  lines 6 to 10 (the quality reviewer's website standard).
  [judgment]

## Choosing

- **Use part C to set expectations of weight and floor**, not of
  idea: it records sizes, sideways scroll at 390 px, missing `dir` and
  missing reduced-motion rules. Use it to argue for the floor checks
  in a client review.
- **Gallery pick versus live check**: a gallery listing is a studio's
  showcase; load the live page on a phone size before using it as a
  reference. Does not fit: judging frame rate here (no graphics card).
- **Near alternative**: [part A](award-teardown-a.md) when the work
  needs ideas rather than measurements.
- **Trap**: treating one load each as a census. It is a sample.
