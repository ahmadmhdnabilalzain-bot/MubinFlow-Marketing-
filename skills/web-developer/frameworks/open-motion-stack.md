# The open motion stack: which tool, when

Use when a site needs scroll stories, page transitions, timelines,
3D or animated artwork. The stack is open source only (MIT, ISC, BSD
or Apache-2.0), pinned, with the licence read from the package's own
file. GSAP is not in it: see [GSAP to open map](gsap-to-open-map.md).

Verified: 2026-12-11; Lenis and Baseline lines re-read 2026-12-14

## Pinned versions (read from the npm registry on 2026-12-11)

- three 0.187.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9:
  MIT. [S212]
- motion 15.0.2: MIT. animejs 4.5.0 (the last 4.x; 5.0.1 was published
  on 2026-12-08 and is not adopted until a build tests it): MIT. [S212]
- lenis 1.3.30: MIT. @theatre/core 0.7.2: Apache-2.0. [S212]
- @rive-app/canvas 2.59.0, lottie-web 5.13.0,
  @lottiefiles/dotlottie-web 0.83.2: MIT. [S212]
- @gltf-transform/cli 4.5.1, meshoptimizer 1.3.0, detect-gpu 5.0.70:
  MIT. [S212]
- Pin exact versions in the lockfile. Before adding any package, open
  its licence file and write the licence in the build file. A package
  with no licence, a custom licence, AGPL or GPL is refused until the
  managing-director agent settles. `@theatre/studio` is AGPL-3.0: use
  it on the agent's own machine to author timelines, never ship it;
  counsel to confirm.
  [S212] [judgment]

## The choice, lightest first

1. **CSS scroll-driven animations** (`animation-timeline: scroll()` or
   `view()`): reveals, progress bars, parallax, pinned-feel sections.
   Zero script. `animation-timeline` is Baseline 2026, newly available
   (working across the latest browsers since October 2026; the page's
   badges list Chrome 115, Firefox 159 and Safari 26), so older phones
   and browsers still lack it: write the end state as the default and
   let the animation enhance. [S215][S8802] Done when the page reads
   correctly with the property ignored.
2. **View Transitions** for page and state changes: same-document
   transitions list Chrome 111, Firefox 144 and Safari 18 on the
   page's badges. [S216][S193] A plain link must still work; a
   transition is an enhancement.
3. **Motion** (the `motion` package): springs, gestures, layout
   animation, scroll-linked values, small timelines. Import only the
   functions used; it is the default for React and plain pages.
   [S212]
4. **anime.js 4**: timelines, staggers, SVG path draw and morph,
   scroll observers, with no React need. Pick it for SVG-heavy story
   sections. [S212]
5. **Lenis**: smooth scroll, only for a camera-led 3D page where the
   scroll position drives the camera and the wheel steps would show.
   It keeps the native scroll position, so find, anchors and the
   keyboard work. Never on a plain content page: it adds weight and a
   lag some users dislike. [S212] [judgment] Under reduced motion
   Lenis 1.3.30 honours the setting by default (`respectReducedMotion`
   is true): smoothing is disabled (the lerp is forced to 1),
   programmatic scrolls are instant and Lenis keeps running, so it
   does not switch itself off. [S8801] Still create it only in the
   no-preference branch; see [smooth scroll](../library/w2/smooth-scroll.md).
6. **three.js** for live 3D; **React Three Fiber** when the site is a
   React or Next.js app, plain three for one hero on a static page;
   **drei** for loaders, controls, environment and text helpers.
   `frameloop="demand"` when the scene is still. [S212] [judgment]
7. **Theatre.js core** to sequence a camera and objects on a timeline,
   authored once, shipped as JSON keyframes. Use it when a designer
   needs to tune a 3D sequence by eye. [S212]
8. **Rive** for state-driven, interactive 2D (a button that reacts, a
   mascot); **Lottie** (dotLottie player) for small one-way loops.
   Weight lines: 100 KB hero, 30 KB icon, 250 KB move to video, from
   the motion-design pack. [judgment]

Rules for the choice:

- One animation library per page. Two engines on one page is a
  failure; pick the one row that does the job.
- Scene code loads after first paint, from a dynamic import, and
  only when the section is near the viewport or the visitor taps.
- Any shader or post-processing (bloom, depth of field, grain) is the
  first thing removed on a mid phone.
- WebGPU: ship the WebGL renderer. WebGPU only where a piece needs
  compute and a WebGL path exists. Support is listed for Chrome and
  Edge 113+, Firefox 141 (Windows) and 145 (macOS ARM), Safari 26,
  yet its own pages call it limited. [S217] [judgment]

## Worked example: Nakhla Dates scroll story (fictional)

Brief: a six-section story from palm to box, English and Arabic. Route:
sections 1 to 4 on CSS scroll-driven reveals and one anime.js SVG path
draw (the palm trunk); section 5 a lazy three.js box turn driven by
scroll with Lenis on; section 6 plain HTML with the order form. Weight:
poster 180 KB, page shell 90 KB script, scene 380 KB code plus a
1.1 MB model, loaded after the poster. Under reduce: Lenis not created, six
stills each with its words. No GSAP anywhere.

## Choosing

- **Brand or sales site**: the top of the stack is the start (scene,
  Lenis, a timeline), per [premium brand sites](premium-brand-sites.md).
- **Other work: the lightest tool that does the effect**: CSS scroll-driven
  animation, then View Transitions, then Motion, then anime.js, then
  Lenis, then a scene. Each step up costs weight and INP; step up only
  when the lighter one cannot do the job.
- **Motion, or anime.js**: Motion for components, gestures, layout and
  springs (React or plain); anime.js for SVG path draw and morph in a
  story section with no React need.
- **Lenis, or native scroll**: Lenis only where scroll position drives a
  camera or a long story; native scroll on any page where people
  compare, search and fill forms. Does not fit: product pages and
  checkouts.
- **Rive, Lottie or dotLottie, or CSS**: CSS for a spinner or hover;
  dotLottie for a flat designed loop; Rive when the artwork reacts to
  state.
- **Trap**: adding a library for one effect that CSS covers. Count the
  kilobytes and the licence line before the install.
- **Trap**: `@theatre/studio` is AGPL; author on your own machine and
  never ship it.
