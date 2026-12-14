# Site records: Award-style 3D showcases

Verified: 2026-12-13. Method, limits and the meaning of each
number are in [the index](index.md).

## 12. brand.ivress.co.jp
- Kind: brand story. Page read: https://brand.ivress.co.jp/ (home or landing
  page only).
- What it does: Japanese brand-story site with a character loader and a WebGPU
  scene path; named FWA Site of the Month, May 2026 [S700].
- Libraries and tools seen: astro, draco, gsap, howler, ktx2, lenis, meshopt,
  postprocessing, scrolltrigger, three, webgpu.
- How it loads: Desktop run stayed on the loader: the renderer reported an error
  (extension query on a null context) in software graphics. The phone profile
  got through and pulled 67 MB, 41 MB of it five scene glb files (14.4, 10.3,
  6.3, 6.1 and 3.9 MB) plus two EXR maps.
- Speed, desktop: 5.9 MB in 33 requests (script 1.0, image 0.0, media 0.0, font
  0.0 MB); FCP 1204 ms, LCP 1352 ms, CLS 0.011; 23 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 67.0 MB in 81 requests; LCP 1600 ms, CLS 0; canvas 1.
- Reduced motion: 125 web animations still running with the setting on (script
  and canvas loops are not counted).
- What makes it stand out: Writes shaders once and runs them on WebGPU and WebGL
  [S700]. The trap: a film-like story that sends a phone 67 MB is far over our
  budget; the loader hides it, not removes it.

## 13. Lacoste Ace Breaker
- Kind: campaign game. Page read:
  https://members-play.lacoste.com/ace-breaker-rg/gb/en/ (home or landing page
  only).
- What it does: A tennis brick-breaker game as a campaign (prizes), full-screen
  WebGL court in green [S700].
- Libraries and tools seen: draco, ktx2, meshopt, three, view-transitions.
- How it loads: Three.js with Draco, KTX2 and Meshopt code present, yet 17.3 MB
  of the 21.8 MB are two PNG textures (10.0 MB and 7.3 MB).
- Speed, desktop: 21.8 MB in 28 requests (script 0.4, image 20.0, media 0.0,
  font 0.0 MB); FCP 140 ms, no LCP reported, CLS 0; one fixed screen; frame rate
  not reported (software graphics).
- Speed, phone emulation: 21.8 MB in 29 requests; no LCP reported, CLS 0; canvas
  1.
- Reduced motion: 2 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: One verb, one loop. The trap: PNG roughness and
  ground maps ship uncompressed to the GPU path; KTX2 would cut them by about an
  order of magnitude [judgment].

## 14. hubtown.co.in
- Kind: real estate. Page read: https://hubtown.co.in/ (home or landing page
  only).
- What it does: India real-estate developer: a glowing cube on water between
  mountains, with side nav and a sound toggle.
- Libraries and tools seen: draco, gsap, ktx2, lenis, meshopt, nuxt,
  postprocessing, scroll-timeline, scrolltrigger, splitting, theatre, three,
  view-transitions, webgpu.
- How it loads: Nuxt, Theatre.js and Three.js; terrain map.glb 8.1 MB and
  several KTX2 textures; a loader counts to 100 before "Explore"; layout shift
  0.477 in our run.
- Speed, desktop: 23.8 MB in 95 requests (script 1.0, image 0.2, media 3.2, font
  0.3 MB); FCP 348 ms, LCP 360 ms, CLS 0.477; one fixed screen; frame rate not
  reported (software graphics).
- Speed, phone emulation: 23.8 MB in 86 requests; LCP 528 ms, CLS 0.579; canvas
  1.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: A B2B brand given a single monolith and a calm night
  scene [S700]; GPU-compressed textures are used well, the 8 MB glb is the cost.

## 15. sleep-well-creatives.com
- Kind: health story. Page read: https://sleep-well-creatives.com/ (home or
  landing page only).
- What it does: An interactive web story about sleep: a cream page with an
  "Enter Site" gate; model files named HandsPhone and Pills suggest phone and
  pill scenes behind it.
- Libraries and tools seen: draco, gsap, hls, ktx2, lenis, meshopt,
  scrolltrigger, splitting, three, webflow.
- How it loads: Our click on the gate failed, so only the gate was seen; behind
  it 43.7 MB had loaded, 39.9 MB of it video (two 7.1 MB clips); models are tiny
  (HandsPhone 128 KB). Webflow with Three.js, GSAP, Lenis.
- Speed, desktop: 43.7 MB in 72 requests (script 0.5, image 0.8, media 39.9,
  font 0.1 MB); FCP 776 ms, LCP 23712 ms, CLS 0.011; 45.9 screens tall; frame
  rate not reported (software graphics).
- Speed, phone emulation: 43.0 MB in 72 requests; LCP 908 ms, CLS 0; canvas 1.
- Reduced motion: 5 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Webflow can host a scroll-driven 3D narrative; small
  glbs keep the 3D cheap while video makes the page heavy.

## 16. Explore Primland
- Kind: resort. Page read: https://explore.ownprimland.com/ (home or landing
  page only).
- What it does: Luxury resort site with a leaf-ring loader, then an aerial view
  of forested terrain with drifting cloud and a consent card.
- Libraries and tools seen: draco, gsap, ktx2, lenis, meshopt, nuxt,
  postprocessing, scrolltrigger, splitting, swiper, theatre, three,
  view-transitions, webgpu.
- How it loads: Nuxt, Three.js, Theatre.js, Lenis; two seasonal KTX2 diffuse
  maps of about 10 MB each; 28 MB in total.
- Speed, desktop: 28.4 MB in 100 requests (script 1.4, image 3.1, media 0.0,
  font 0.2 MB); FCP 312 ms, LCP 312 ms, CLS 0.003; one fixed screen; frame rate
  not reported (software graphics).
- Speed, phone emulation: 13.2 MB in 99 requests; LCP 536 ms, CLS 0.004; canvas
  1.
- Reduced motion: n/a web animations still running with the setting on (script
  and canvas loops are not counted).
- What makes it stand out: Seasonal terrain textures (fall and summer file
  names) sell place and time of year; the ten-MB maps show GPU-compressed is not
  small.

## 17. oryzo.ai
- Kind: product launch. Page read: https://oryzo.ai (home or landing page only).
- What it does: A fictional cork-coaster launch by a 3D studio: one object on a
  desk, 63 screens of scroll, a coffee-bean particle ending.
- Libraries and tools seen: astro, gsap, hls, rive, splitting, three.
- How it loads: Astro, Three.js, GSAP, Rive and video; 19.4 MB; a Gaussian-splat
  file (extension .sog, 3.1 MB) and 8 videos; the Rive runtime wasm loads from a
  public CDN.
- Speed, desktop: 19.4 MB in 184 requests (script 0.7, image 7.8, media 2.6,
  font 0.4 MB); FCP 876 ms, LCP 25120 ms, CLS 0; 63 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 12.9 MB in 148 requests; LCP 22968 ms, CLS 0; canvas
  6.
- Reduced motion: 3 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Sells one object with weight and depth, took Site of
  the Month April 2026 [S700]. Risk: a third-party CDN for the wasm.
