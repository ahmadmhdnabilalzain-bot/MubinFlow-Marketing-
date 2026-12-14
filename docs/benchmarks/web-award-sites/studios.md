# Site records: Studios and portfolios

Verified: 2026-12-13. Method, limits and the meaning of each
number are in [the index](index.md).

## 1. basement.studio
- Kind: studio. Page read: https://basement.studio/ (home or landing page only).
- What it does: Home page opens on a wireframe 3D office scene with a
  pixel-dither depth look and a Human / Machine switch; type-led footer.
- Libraries and tools seen: draco, hls, ktx2, meshopt, next, r3f,
  scroll-timeline, three, view-transitions, webgpu.
- How it loads: Page text paints first (LCP is DOM text), then two glb scenes
  (office about 2.3 MB, office items about 2.6 MB) load as fetches; five video
  elements; 47 preload hints.
- Speed, desktop: 16.2 MB in 284 requests (script 2.5, image 3.1, media 0.7,
  font 0.1 MB); FCP 452 ms, LCP 452 ms, CLS 0; 7.5 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 15.7 MB in 289 requests; LCP 544 ms, CLS 0; canvas 1.
- Reduced motion: 38 web animations still running with the setting on (script
  and canvas loops are not counted).
- What makes it stand out: One scene carries the brand idea and a two-state
  toggle gives it play; the 3D is drawn as lines, so the file and the shading
  stay cheap.

## 2. bruno-simon.com
- Kind: portfolio. Page read: https://bruno-simon.com/ (home or landing page
  only).
- What it does: A glowing arc on a grid floor at load; the page loads a physics
  engine and area models, so the portfolio is a world you move through rather
  than a list of pages.
- Libraries and tools seen: draco, gsap, ktx2, meshopt, postprocessing,
  scrolltrigger, three, webgpu.
- How it loads: Small HTML shell with no h1; the physics engine (Rapier, about
  1.6 MB of wasm) and compressed glb areas load as fetches before play.
- Speed, desktop: 7.5 MB in 124 requests (script 1.2, image 0.0, media 0.0, font
  0.1 MB); FCP 4172 ms, no LCP reported, CLS 0; one fixed screen; frame rate not
  reported (software graphics).
- Speed, phone emulation: 7.5 MB in 118 requests; no LCP reported, CLS 0; canvas
  1.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: The hero is a verb (drive), not a picture. Physics
  wasm is the largest single asset; the whole idea costs 7.5 MB.

## 3. immersive-g.com
- Kind: studio. Page read: https://immersive-g.com/ (home or landing page only).
- What it does: Studio site that opens on a light loader with a counter and the
  line "Innovative digital experiences studio", then a WebGL scene (asset names
  point to reliefs and rocks) with a sound library.
- Libraries and tools seen: draco, gsap, howler, ktx2, lenis, lottie, meshopt,
  postprocessing, scrolltrigger, splitting, three.
- How it loads: Counter-style loader; glb reliefs (4.7 MB), footer glb (3.7 MB)
  and KTX2 normal maps (2.3 MB) are the weight; 12 canvas elements.
- Speed, desktop: 26.4 MB in 160 requests (script 1.0, image 4.8, media 0.0,
  font 0.1 MB); FCP 372 ms, LCP 21000 ms, CLS 0; one fixed screen; frame rate
  not reported (software graphics).
- Speed, phone emulation: 23.2 MB in 138 requests; LCP 15356 ms, CLS 0; canvas
  12.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: A real preload stage hides about 26 MB of assets
  behind a branded counter; the cost is a late first scene.

## 4. makemepulse.com
- Kind: studio. Page read: https://www.makemepulse.com/ (home or landing page
  only).
- What it does: Big lowercase type "global creative studio" with hand-gesture
  images (file names hand-peace, hand-rock) and a consent panel on the page.
- Libraries and tools seen: gsap, lenis, lottie, nuxt, scrolltrigger,
  view-transitions.
- How it loads: Server-rendered (Nuxt); only 1.7 MB in total although 186
  requests; WebP sprites fetched on demand; 105 preload hints.
- Speed, desktop: 1.7 MB in 186 requests (script 0.7, image 0.5, media 0.0, font
  0.1 MB); FCP 460 ms, LCP 548 ms, CLS 0; 10 screens tall; scroll 59 fps, p95
  frame 16.8 ms.
- Speed, phone emulation: 1.2 MB in 156 requests; LCP 448 ms, CLS 0; canvas 0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: The lightest rich studio in the set: motion is Lenis
  plus GSAP over WebP and Lottie, with no 3D engine at all.

## 5. resn.co.nz
- Kind: studio. Page read: https://resn.co.nz/ (home or landing page only).
- What it does: Dark home screen with a faceted shard shape drawn in a 3D scene;
  six canvases; sound library present.
- Libraries and tools seen: gsap, howler, postprocessing, three.
- How it loads: A 4 KB HTML shell: no h1 and no text until the 4.0 MB main
  script runs, so the page is invisible to a non-script reader.
- Speed, desktop: 24.6 MB in 130 requests (script 4.8, image 13.3, media 0.0,
  font 0.2 MB); FCP 1072 ms, LCP 9580 ms, CLS 0; one fixed screen; frame rate
  not reported (software graphics).
- Speed, phone emulation: 29.7 MB in 149 requests; LCP 9904 ms, CLS 0; canvas 6.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Strong live 3D look, and the clearest example of the
  cost of a script-only page: nothing indexable in the raw HTML.

## 6. 14islands.com
- Kind: studio. Page read: https://14islands.com/ (home or landing page only).
- What it does: Plain, type-led studio home (white page, large sans) with a hero
  video and a React Three Fiber canvas (r3f found in the scripts).
- Libraries and tools seen: hls, lenis, next, r3f, three.
- How it loads: Next.js, server-rendered; one 11.2 MB video is the largest
  asset; one canvas element on the page.
- Speed, desktop: 14.6 MB in 128 requests (script 1.3, image 0.8, media 11.2,
  font 0.1 MB); FCP 592 ms, LCP 776 ms, CLS 0; 11.4 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 3.3 MB in 126 requests; LCP 724 ms, CLS 0; canvas 1.
- Reduced motion: 2 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Editorial calm around a single canvas: text is DOM,
  so the page reads with the canvas off.

## 7. dogstudio.co
- Kind: studio. Page read: https://dogstudio.co/ (home or landing page only).
- What it does: A sculpted wolf model fills the hero under big serif type "We
  Make Good Shit", with a consent card on top.
- Libraries and tools seen: draco, gsap, postprocessing, three, wordpress.
- How it loads: WordPress with Three.js; the wolf is one Draco glb (about 0.9
  MB); a 1440 px background PNG (0.9 MB) is a second hero asset.
- Speed, desktop: 8.6 MB in 66 requests (script 0.9, image 4.9, media 0.0, font
  0.2 MB); FCP 1600 ms, LCP 2220 ms, CLS 0; 4.2 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 2.3 MB in 55 requests; LCP 1748 ms, CLS 0.194; canvas
  0.
- Reduced motion: 3 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: One well-modelled creature and one headline outsell a
  scene full of objects; Draco keeps the model under 1 MB.

## 8. cuberto.com
- Kind: agency. Page read: https://cuberto.com/ (home or landing page only).
- What it does: Dark agency page: a rounded video card ("AI Video Production")
  with a circular custom cursor over its button, then soft gradient sections.
- Libraries and tools seen: astro, gsap, lenis, scrolltrigger, view-transitions.
- How it loads: Astro; the largest asset is a 4.3 MB video named mask; Lenis
  plus GSAP ScrollTrigger; layout shift 0.1 in our run.
- Speed, desktop: 7.2 MB in 93 requests (script 0.5, image 1.3, media 5.4, font
  0.0 MB); FCP 568 ms, LCP 568 ms, CLS 0.1; 14.7 screens tall; scroll 27.6 fps,
  p95 frame 83.3 ms.
- Speed, phone emulation: 8.6 MB in 89 requests; LCP 380 ms, CLS 0; canvas 0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Video and a custom cursor give depth and play without
  WebGL (no canvas context was asked for); the same needs a poster and a
  reduced-motion still.

## 9. hellomonday.com
- Kind: studio. Page read: https://www.hellomonday.com/ (home or landing page
  only).
- What it does: Light page of line-drawn characters and huge serif section
  titles, with a desk illustration in the footer; two WebGL contexts.
- Libraries and tools seen: gsap, hls, lenis, pixi, postprocessing, webgpu.
- How it loads: Only 31 requests but 12 MB, 10.8 MB of it one stabilised video;
  Lenis smooth scroll and Pixi code present.
- Speed, desktop: 12.0 MB in 31 requests (script 0.9, image 0.1, media 10.8,
  font 0.1 MB); FCP 1484 ms, LCP 2992 ms, CLS 0; 11.8 screens tall; frame rate
  not reported (software graphics).
- Speed, phone emulation: 21.8 MB in 66 requests; LCP 2272 ms, CLS 0; canvas 2.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Video carries the weight and the page scripts stay
  about 0.9 MB; illustration gives personality that no 3D scene needs.

## 10. obys.agency
- Kind: studio. Page read: https://obys.agency/ (home or landing page only).
- What it does: Black screen with a round-corner mark and a number counter, then
  a single WebGL2 canvas.
- Libraries and tools seen: none matched.
- How it loads: No known library found: custom code; 3 MB in total; no h1 in the
  raw HTML.
- Speed, desktop: 3.0 MB in 46 requests (script 0.2, image 2.7, media 0.0, font
  0.0 MB); FCP 1388 ms, LCP 1388 ms, CLS 0; one fixed screen; frame rate not
  reported (software graphics).
- Speed, phone emulation: 1.6 MB in 27 requests; LCP 2292 ms, CLS 1; canvas 0.
- Reduced motion: 1 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: A full custom engine in 0.2 MB of script; the loader
  counter is the brand moment.

## 11. darkroom.engineering
- Kind: studio. Page read: https://www.darkroom.engineering/ (home or landing
  page only).
- What it does: Red monospace-style display type on black, "where things get
  developed", with terminal-like captions; 8 short muted videos.
- Libraries and tools seen: scroll-timeline.
- How it loads: 1.0 MB in 18 requests; no animation library found, scroll
  timeline CSS only; the authors of Lenis ship no Lenis here.
- Speed, desktop: 1.0 MB in 18 requests (script 0.0, image 0.1, media 0.9, font
  0.0 MB); FCP 772 ms, LCP 6256 ms, CLS 0.029; 9.8 screens tall; scroll 45.4
  fps, p95 frame 66.7 ms.
- Speed, phone emulation: 4.3 MB in 15 requests; LCP 5704 ms, CLS 0; canvas 0.
- Reduced motion: 7 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Proof that award-level feel needs no weight: one type
  voice, one colour, small videos. LCP was still slow (5.5 to 6.3 s) because the
  largest element is a video poster.
