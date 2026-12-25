# Site records: Technology products

Verified: 2026-12-13. Method, limits and the meaning of each
number are in [the index](index.md).

## 18. anthropic.com
- Kind: AI lab. Page read: https://www.anthropic.com/ (home or landing page
  only).
- What it does: Serif editorial home: a sentence-long mission, then a blue
  hand-drawn grid illustration; calm.
- Libraries and tools seen: gsap, lottie, next, scroll-timeline, scrolltrigger,
  splitting, view-transitions.
- How it loads: Next.js; 2.8 MB with 0.7 MB of custom fonts; LCP 1.2 s; the hero
  image is a 0.9 MB WebP.
- Speed, desktop: 2.8 MB in 76 requests (script 0.8, image 0.9, media 0.0, font
  0.7 MB); FCP 528 ms, LCP 1160 ms, CLS 0; 3.6 screens tall; scroll 54.1 fps,
  p95 frame 33.4 ms.
- Speed, phone emulation: 3.0 MB in 76 requests; LCP 1068 ms, CLS 0; canvas 1.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Restraint: type and one illustration; motion is GSAP
  and CSS scroll timelines, never 3D.

## 19. cursor.com
- Kind: dev tool. Page read: https://cursor.com/ (home or landing page only).
- What it does: White product page with a download call and a cookie panel; the
  page announced a rename on the probe date.
- Libraries and tools seen: hls, next, scroll-timeline, swiper,
  view-transitions.
- How it loads: Next.js; LCP 7.7 s, driven by a 1.5 MB PNG wallpaper; layout
  shift 0.556 once the banner and hero settled.
- Speed, desktop: 6.7 MB in 240 requests (script 3.4, image 2.0, media 0.1, font
  0.4 MB); FCP 484 ms, LCP 7732 ms, CLS 0.556; 10.1 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 7.0 MB in 233 requests; LCP 7400 ms, CLS 0.003; canvas
  0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Plain layout, strong copy; a lesson in what a large
  PNG and a late banner do to LCP and shift.

## 20. runwayml.com
- Kind: AI video. Page read: https://runwayml.com/ (home or landing page only).
- What it does: Full-bleed warm film hero under headline "Intelligent tools for
  scaling content and teams".
- Libraries and tools seen: gsap, hls, next, scroll-timeline, scrolltrigger,
  view-transitions.
- How it loads: Next.js with GSAP; 80.6 MB and 34 videos on one page load plus
  scroll; images alone 47.5 MB (one WebP is 11.7 MB).
- Speed, desktop: 80.6 MB in 312 requests (script 2.6, image 47.5, media 0.0,
  font 0.2 MB); FCP 436 ms, LCP 460 ms, CLS 0.004; 5.7 screens tall; scroll 31.4
  fps, p95 frame 83.4 ms.
- Speed, phone emulation: 63.4 MB in 258 requests; LCP 496 ms, CLS 0; canvas 0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: The product is video, so the page is video; weight
  shows when lazy loading is generous. A budget would cap the hero asset.

## 21. framer.com
- Kind: site builder. Page read: https://www.framer.com/ (home or landing page
  only).
- What it does: Black hero with an animated editor mock showing an agent
  working.
- Libraries and tools seen: framer-motion, framer-site, lenis, scroll-timeline,
  view-transitions.
- How it loads: Framer runtime; 3,435 DOM nodes, 54 preload hints, 13 font files
  (1.0 MB); 8.3 MB total.
- Speed, desktop: 8.3 MB in 246 requests (script 1.6, image 3.0, media 2.4, font
  1.0 MB); FCP 476 ms, LCP 476 ms, CLS 0; 13.8 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 4.0 MB in 167 requests; LCP 440 ms, CLS 0; canvas 0.
- Reduced motion: 25 web animations still running with the setting on (script
  and canvas loops are not counted).
- What makes it stand out: Product UI as the hero, built by their own tool;
  shows what a no-code runtime ships: heavy DOM, many fonts.

## 22. webflow.com
- Kind: site builder. Page read: https://webflow.com/ (home or landing page
  only).
- What it does: Light page, big headline "Build for what's next", carousel of
  product proof cards.
- Libraries and tools seen: gsap, lottie, scrolltrigger, splitting, swiper,
  three, webflow.
- How it loads: Webflow runtime with GSAP, Lottie and a Three.js global; 7.2 MB;
  LCP 1.6 s.
- Speed, desktop: 7.2 MB in 267 requests (script 2.5, image 4.3, media 0.0, font
  0.2 MB); FCP 1012 ms, LCP 1620 ms, CLS 0; 9.4 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 7.1 MB in 272 requests; LCP 4300 ms, CLS 0.063; canvas
  0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Interactions are built in the product (GSAP under
  Webflow Interactions), so no hand code is needed for scroll moves.

## 23. spline.design
- Kind: 3D tool. Page read: https://spline.design/ (home or landing page only).
- What it does: Black page, "The 3D design tool for your team and agents", an
  editor window below; five canvases.
- Libraries and tools seen: draco, next, postprocessing, r3f, spline, swiper,
  three, webgpu.
- How it loads: Next.js with the Spline runtime and r3f; scene files are small
  (about 80 KB splinecode); 2.9 MB total.
- Speed, desktop: 2.9 MB in 146 requests (script 2.3, image 0.1, media 0.0, font
  0.2 MB); FCP 688 ms, LCP 688 ms, CLS 0; 9.6 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 4.7 MB in 140 requests; LCP 784 ms, CLS 0; canvas 5.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Tiny scene files. The console logged an error that a
  scene was exported for WebGPU only: export a path for both backends.

## 24. figma.com
- Kind: design tool. Page read: https://www.figma.com/ (home or landing page
  only).
- What it does: White product home with layered phone mock and a pause control
  for the motion.
- Libraries and tools seen: hls, next, rive, scroll-timeline, three.
- How it loads: Next.js with Rive; 38.6 MB, 593 requests, 65 video loads in our
  scroll; the page has a visible pause button.
- Speed, desktop: 38.6 MB in 593 requests (script 3.5, image 1.4, media 0.0,
  font 0.3 MB); FCP 436 ms, LCP 3192 ms, CLS 0.047; 10 screens tall; scroll 11.2
  fps, p95 frame 250 ms.
- Speed, phone emulation: 42.4 MB in 678 requests; LCP 504 ms, CLS 0.204; canvas
  2.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: A pause control for motion is built in; Rive for UI
  loops.

## 25. resend.com
- Kind: dev tool. Page read: https://resend.com/ (home or landing page only).
- What it does: Dark developer page with a 3D cube hero (a Spline scene) and a
  giant lettered footer.
- Libraries and tools seen: draco, next, postprocessing, scroll-timeline, three,
  view-transitions.
- How it loads: Next.js with Three.js and a 0.5 MB splinecode cube; 7.7 MB; 303
  requests.
- Speed, desktop: 7.7 MB in 303 requests (script 3.2, image 1.5, media 1.4, font
  0.3 MB); FCP 804 ms, LCP 1360 ms, CLS 0; 14.9 screens tall; frame rate not
  reported (software graphics).
- Speed, phone emulation: 6.8 MB in 258 requests; LCP 708 ms, CLS 0.021; canvas
  0.
- Reduced motion: 8 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: One small 3D object on an otherwise plain SaaS page:
  the accent is cheap and the page works without it.

## 26. notion.com
- Kind: workspace tool. Page read: https://www.notion.com/ (home or landing page
  only).
- What it does: Light product page; Arabic and other locales offered.
- Libraries and tools seen: next, scroll-timeline, swiper, view-transitions.
- How it loads: Next.js; 5.1 MB; 49 preload hints; Noto Sans Arabic declared in
  the font list.
- Speed, desktop: 5.1 MB in 319 requests (script 2.9, image 1.2, media 0.0, font
  0.3 MB); FCP 1200 ms, LCP 1200 ms, CLS 0.028; 5.4 screens tall; scroll 51.5
  fps, p95 frame 33.3 ms.
- Speed, phone emulation: 5.7 MB in 313 requests; LCP 1168 ms, CLS 0; canvas 0.
- Reduced motion: 49 web animations still running with the setting on (script
  and canvas loops are not counted).
- What makes it stand out: Arabic is declared as a locale and font, loaded only
  when needed; a way to load Arabic fonts [judgment].
