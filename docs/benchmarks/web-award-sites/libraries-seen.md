# Libraries seen on the 41 sites

Verified: 2026-12-13. Counts are text and URL matches by
[detect-stack](../../../skills/web-developer/scripts/detect-stack.mjs)
on each home page load plus scroll [S724]. A match shows the code is
in a loaded file, not that it runs. `webaudio` (22 sites) is left out:
analytics and video players also create audio contexts. Licences and
verdicts are in [repos-w3](
../../../skills/web-developer/library/w3/repos-w3.md).

## Counts (sites out of 41)

- GSAP core or its plugins (text match): 22
- GSAP ScrollTrigger: 18
- Three.js (WebGL 3D engine): 18
- startViewTransition in code: 18
- Swiper carousel: 17
- Next.js: 15
- CSS scroll-driven animation in styles or code: 14
- EffectComposer or postprocessing passes: 12
- Draco geometry decoder: 11
- HLS video player code: 11
- Lenis smooth scroll: 11
- Lottie or dotLottie: 10
- text splitting code (SplitText or similar): 10
- KTX2 and Basis texture transcoder: 8
- Meshopt decoder: 8
- WebGPU code path (text match): 8
- Astro: 4 (cuberto, ivress, oryzo, porsche)
- Howler audio: 3 (immersive, resn, ivress)
- Nuxt: 3 (makemepulse, hubtown, primland)
- React Three Fiber: 3 (basement, 14islands, spline)
- Shopify: 3 (liquiddeath, noma, nothing)
- WordPress: 3 (dogstudio, rimac, noma)
- Framer Motion: 2 (framer, mclaren)
- Pixi: 2 (hellomonday, ferrari)
- Rive runtime: 2 (oryzo, figma)
- Theatre.js (animation and camera paths): 2 (hubtown, primland)
- Webflow runtime: 2 (sleepwell, webflow)
- Barba page transitions: 1 (rimac)
- Framer hosting runtime: 1 (framer)
- Motion (motion.dev): 1 (rivian)
- Spline runtime: 1 (spline)

## Reading the counts

- GSAP text matches include the licence banner, so 22 overstates use;
  ScrollTrigger (18) is the better sign of scroll-driven work.
- `startViewTransition` (18) sits in framework code as well as in
  page code. Do not read it as view-transition pages.
- A site with no match at all (obys) runs custom code.
- Spline appears on one site as a runtime, but a Spline scene file
  also drove the cube on resend.com, so file names beat counts.
