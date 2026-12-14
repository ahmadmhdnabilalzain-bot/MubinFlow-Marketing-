# Site records: Automotive and configurators

Verified: 2026-12-13. Method, limits and the meaning of each
number are in [the index](index.md).

## 27. lotuscars.com
- Kind: car maker. Page read: https://www.lotuscars.com/ (home or landing page
  only).
- What it does: Full-bleed car photograph and video with big light-weight type,
  tabs (overview, interior, drive, specs) and three spec counters.
- Libraries and tools seen: gsap, lottie, scrolltrigger, swiper,
  view-transitions.
- How it loads: GSAP and Swiper; 10 MB; 184 requests; hero video 0.7 MB.
- Speed, desktop: 10.0 MB in 184 requests (script 4.1, image 3.3, media 2.2,
  font 0.1 MB); FCP 1320 ms, LCP 1788 ms, CLS 0.001; 10.1 screens tall; scroll
  49.5 fps, p95 frame 33.4 ms.
- Speed, phone emulation: 5.2 MB in 332 requests; LCP 968 ms, CLS 0.002; canvas
  0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Numbers as the second layer of the hero (0-100 time,
  top speed, power) give the car a story without a 3D model.

## 28. lucidmotors.com
- Kind: car maker. Page read: https://lucidmotors.com/ (home or landing page
  only).
- What it does: Hero photograph of a family with the car at a house, award copy,
  two calls to action; a red offer strip on top.
- Libraries and tools seen: next, swiper.
- How it loads: Next.js; 30.8 MB, 416 requests, 20.4 MB of media; layout shift
  0.452 in our run.
- Speed, desktop: 30.8 MB in 416 requests (script 4.8, image 4.4, media 20.4,
  font 0.6 MB); FCP 476 ms, LCP 476 ms, CLS 0.452; 26 screens tall; scroll 50.8
  fps, p95 frame 33.4 ms.
- Speed, phone emulation: 26.5 MB in 469 requests; LCP 304 ms, CLS 0.814; canvas
  0.
- Reduced motion: 1 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Lifestyle photography, not the car alone: people sell
  a luxury family car.

## 29. cars.mclaren.com
- Kind: car maker. Page read: https://cars.mclaren.com/ (home or landing page
  only).
- What it does: Black screen, orange light panel and "McLaren never stands
  still" under a US consent card.
- Libraries and tools seen: framer-motion, gsap, scroll-timeline, scrolltrigger,
  splitting, swiper.
- How it loads: A 12 KB shell (no h1 in raw HTML); hero video 8.7 MB at 2.7K;
  layout shift 0.255.
- Speed, desktop: 13.6 MB in 46 requests (script 1.0, image 1.4, media 11.0,
  font 0.1 MB); FCP 1332 ms, LCP 2948 ms, CLS 0.255; 4.2 screens tall; scroll
  36.5 fps, p95 frame 33.4 ms.
- Speed, phone emulation: 13.4 MB in 44 requests; LCP 12344 ms, CLS 0.277;
  canvas 0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Film-first hero; the 3D lives in a separate
  configurator [S701].

## 30. polestar.com
- Kind: car maker. Page read: https://www.polestar.com/ (home or landing page
  only).
- What it does: Close crop of a car behind a large consent card; Arabic and
  right-to-left offered.
- Libraries and tools seen: scroll-timeline, swiper, view-transitions.
- How it loads: Lightest car site: 3.7 MB, 72 requests; hreflang Arabic and
  dir=rtl present in the raw HTML.
- Speed, desktop: 3.7 MB in 72 requests (script 1.5, image 0.4, media 1.5, font
  0.0 MB); FCP 624 ms, LCP 964 ms, CLS 0.001; 5.3 screens tall; scroll 51.9 fps,
  p95 frame 33.4 ms.
- Speed, phone emulation: 7.0 MB in 76 requests; LCP 712 ms, CLS 0; canvas 0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: A flagship site that supports Arabic and RTL for the
  Gulf with a small page.

## 31. rimac-automobili.com
- Kind: car maker. Page read: https://www.rimac-automobili.com/ (home or landing
  page only).
- What it does: Hypercar on a road in rain, "Nevera and Nevera R", side index
  and a Discover link.
- Libraries and tools seen: barba, gsap, lottie, postprocessing, scrolltrigger,
  splitting, swiper, three, wordpress.
- How it loads: WordPress with Barba page transitions, GSAP and Three.js; 9.5 MB
  hero video; LCP 9.6 s.
- Speed, desktop: 18.1 MB in 35 requests (script 2.8, image 4.6, media 9.5, font
  0.4 MB); FCP 2064 ms, LCP 9580 ms, CLS 0; one fixed screen; frame rate not
  reported (software graphics).
- Speed, phone emulation: 18.1 MB in 37 requests; LCP 3892 ms, CLS 0; canvas 2.
- Reduced motion: 7 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Page transitions with Barba plus a film-led home; the
  only car home page in the set that asked for WebGL.

## 32. rivian.com
- Kind: car maker. Page read: https://rivian.com/ (home or landing page only).
- What it does: Seaside photograph of an R1S with a model name behind and
  demo-drive buttons.
- Libraries and tools seen: gsap, lottie, motion, next, scroll-timeline,
  scrolltrigger, view-transitions.
- How it loads: Next.js with GSAP; 20.5 MB, 514 requests, 21 video loads; layout
  shift 1.14; LCP 9.1 s.
- Speed, desktop: 20.5 MB in 514 requests (script 6.3, image 5.2, media 8.0,
  font 0.5 MB); FCP 588 ms, LCP 9120 ms, CLS 1.143; 20.6 screens tall; scroll
  54.3 fps, p95 frame 16.8 ms.
- Speed, phone emulation: 9.2 MB in 324 requests; LCP 420 ms, CLS 0; canvas 3.
- Reduced motion: 3 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Big cinematic scroll (20 screens) but the layout
  shift and weight show the cost.

## 33. lamborghini.com
- Kind: car maker. Page read: https://www.lamborghini.com/ (home or landing page
  only).
- What it does: Dark hero with giant "Temerario Spyder" type and a consent bar.
- Libraries and tools seen: gsap, hls, lottie, next, scrolltrigger, swiper,
  view-transitions.
- How it loads: Next.js with GSAP and Lottie; hero images 2.0 and 1.6 MB; LCP
  9.4 s.
- Speed, desktop: 9.7 MB in 76 requests (script 2.2, image 5.2, media 0.0, font
  0.3 MB); FCP 980 ms, LCP 9392 ms, CLS 0.008; 4.8 screens tall; scroll 54.5
  fps, p95 frame 33.3 ms.
- Speed, phone emulation: 8.5 MB in 72 requests; LCP 2004 ms, CLS 0.044; canvas
  0.
- Reduced motion: 6 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Giant type masked over a dark car; strong but slow to
  settle.

## 34. porsche.com
- Kind: car maker. Page read: https://www.porsche.com/ (home or landing page
  only).
- What it does: Official site: a film hero behind a consent card and a locale
  banner at the top.
- Libraries and tools seen: astro, next.
- How it loads: Next.js and Astro; hero film in HLS segments of about 0.6 MB; a
  raw HTTP fetch got 403 though the browser loaded it; LCP 11.8 s.
- Speed, desktop: 5.4 MB in 226 requests (script 1.0, image 2.1, media 2.1, font
  0.1 MB); FCP 1184 ms, LCP 11808 ms, CLS 0.027; 9.1 screens tall; scroll 44.6
  fps, p95 frame 50 ms.
- Speed, phone emulation: 8.8 MB in 228 requests; LCP 13720 ms, CLS 0.224;
  canvas 0.
- Reduced motion: 5 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: Streams its hero video in HLS segments so the first
  frame starts early.

## 35. ferrari.com
- Kind: car maker. Page read: https://www.ferrari.com/ (home or landing page
  only).
- What it does: Black screen with the horse mark, then a film hero "Scuderia
  Ferrari HP"; lower down, editorial tiles and a newsletter box.
- Libraries and tools seen: gsap, pixi, postprocessing, scrolltrigger, swiper,
  webgpu.
- How it loads: 62.4 MB; one 42 MB streamed response; Pixi and GSAP; a raw HTTP
  fetch got 403 though the browser loaded it.
- Speed, desktop: 62.4 MB in 264 requests (script 5.6, image 1.0, media 0.0,
  font 0.1 MB); FCP 2260 ms, LCP 2924 ms, CLS 0.035; 4.4 screens tall; scroll
  39.1 fps, p95 frame 66.7 ms.
- Speed, phone emulation: 9.9 MB in 206 requests; LCP 4104 ms, CLS 0.221; canvas
  0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: The brand mark is the loader; the real-time car is a
  streamed Unreal pipeline in the configurator, not a web scene [S701].

## 36. Nike By You (landing page)
- Kind: configurator. Page read: https://www.nike.com/nike-by-you (home or
  landing page only).
- What it does: The landing page of a made-to-order shoe configurator: a radial
  collage of shoe renders around the title.
- Libraries and tools seen: lottie, next, swiper.
- How it loads: Next.js; 37.6 MB; 46 video loads; no canvas on this page, the
  design tool (Babylon.js per [S701]) opens after a click and we did not open
  it.
- Speed, desktop: 37.6 MB in 354 requests (script 3.6, image 0.5, media 0.0,
  font 0.3 MB); FCP 1212 ms, LCP 4424 ms, CLS 0; 7.2 screens tall; scroll 59
  fps, p95 frame 16.8 ms.
- Speed, phone emulation: 16.0 MB in 880 requests; LCP 1400 ms, CLS 0.069;
  canvas 0.
- Reduced motion: 0 web animations still running with the setting on (script and
  canvas loops are not counted).
- What makes it stand out: The landing sells the possible; the 3D tool is a
  separate, heavy step, as in every configurator in the set [S701].
