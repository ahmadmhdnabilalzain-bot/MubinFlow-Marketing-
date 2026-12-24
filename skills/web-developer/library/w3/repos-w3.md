# Open-source libraries for creative web (W3)

Verified: 2026-12-13. Nothing is vendored. Licence text was read from
each library's LICENSE file or, where none was found, the npm field
([S723] and the per-library sources). "Last release" is the npm
publish date: the GitHub API was blocked here, so commit activity was
not read. "Seen on" counts the 41 sites of the
teardown (`docs/benchmarks/web-award-sites/libraries-seen.md`).
Verdicts: use where commercial use is allowed; study only; reject.
Sites' own code is never copied.
A verdict of use is about the licence: `site_workspace` installs only
its allowlist, so report any other package as not built.

## three.js (mrdoob/three.js)
- Licence: MIT [S730]
- Latest, released: 0.187.0, 2026-10-30
- Seen on: 18
- Gives: the WebGL and WebGPU engine, loaders, examples, TSL shaders
- Verdict: use where commercial use is allowed; our default 3D engine

## React Three Fiber
- Licence: MIT [S731]
- Latest, released: 9.8.2, 2026-10-14
- Seen on: 3
- Gives: three.js as React components, frame loop, events
- Verdict: use where commercial use is allowed; with Next.js sites

## drei
- Licence: MIT [S732]
- Latest, released: 10.7.9, 2026-09-25
- Seen on: not matched
- Gives: helpers: controls, loaders, text, environment, instancing
- Verdict: use where commercial use is allowed

## postprocessing (pmndrs)
- Licence: Zlib [S733]
- Latest, released: 6.39.6, 2026-11-01
- Seen on: 12 (pass names match; the three.js examples use them too)
- Gives: merged-pass bloom, depth of field, SMAA and more
- Verdict: use where commercial use is allowed; Zlib licence needs the notice
  kept

## Theatre.js core
- Licence: Apache-2.0 [S736]
- Latest, released: 0.7.2, 2024-05-19
- Seen on: 2
- Gives: keyframed sequences and camera paths with a studio editor
- Verdict: use where commercial use is allowed; last release 2024, check upkeep

## cannon-es
- Licence: MIT [S734]
- Latest, released: 0.20.0, 2022-08-12
- Seen on: not matched
- Gives: small rigid-body physics
- Verdict: use where commercial use is allowed; last release 2022, prefer Rapier

## Rapier (wasm)
- Licence: Apache-2.0 [S735]
- Latest, released: 0.21.0, 2026-09-25
- Seen on: filename on 1
- Gives: fast physics for drivable or toss scenes
- Verdict: use where commercial use is allowed; adds about 1.6 MB wasm (seen on
  bruno-simon.com)

## Lenis
- Licence: MIT [S737]
- Latest, released: 1.3.30, 2026-12-01
- Seen on: 11
- Gives: smooth scroll with a raf hook, small
- Verdict: reject for our builds: native scroll only, never taken over
  (LEDGER 4sh item 103)

## Locomotive Scroll 5
- Licence: MIT [S738]
- Latest, released: 5.1.2, 2026-12-02
- Seen on: not matched
- Gives: smooth scroll and scroll triggers on Lenis
- Verdict: reject for our builds, as Lenis

## Motion (motion.dev)
- Licence: MIT [S739]
- Latest, released: 15.0.2, 2026-12-08
- Seen on: 1
- Gives: springs, timelines, scroll and layout animation
- Verdict: use where commercial use is allowed; our default motion library

## anime.js
- Licence: MIT [S761]
- Latest, released: 5.0.1, 2026-12-08
- Seen on: not matched
- Gives: timelines, SVG, scroll
- Verdict: use where commercial use is allowed; named in the GSAP map

## GSAP
- Licence: Standard 'no charge' licence (page read) [S703]
- Latest, released: 3.15.1, 2026-11-04
- Seen on: 22 text, 18 ScrollTrigger
- Gives: timelines, ScrollTrigger, Flip, SplitText
- Verdict: study only: owner rule 4dx keeps it out of every build,
  whatever the licence says; open map in gsap-to-open-map.md

## OGL
- Licence: Unlicense [S740]
- Latest, released: 1.0.11, 2025-01-27
- Seen on: not matched
- Gives: tiny WebGL library for shader-led pages
- Verdict: study only: our builds use three.js here (website guide G41);
  Unlicense, no licence file at the repository root

## PixiJS
- Licence: MIT [S741]
- Latest, released: 8.23.0, 2026-11-11
- Seen on: 2
- Gives: fast 2D WebGL and WebGPU renderer
- Verdict: use where commercial use is allowed; for 2D effects, not scenes

## Babylon.js
- Licence: Apache-2.0 [S742]
- Latest, released: 9.39.0, 2026-12-08
- Seen on: not matched
- Gives: full engine with inspector; the configurator choice of some brands
  [S701]
- Verdict: use where commercial use is allowed; pick for rule-heavy
  configurators, see W1 pack

## PlayCanvas engine
- Licence: MIT [S743]
- Latest, released: 2.24.4, 2026-12-09
- Seen on: not matched
- Gives: engine with editor, splat support (SOG) [S716]
- Verdict: use where commercial use is allowed; the editor is a hosted service,
  not assumed free

## Rive runtime
- Licence: MIT [S744]
- Latest, released: 2.59.0, 2026-12-09
- Seen on: 2
- Gives: state-machine vector animation, small file
- Verdict: use where commercial use is allowed; the editor is a separate
  service, check its plan

## lottie-web
- Licence: MIT [S745]
- Latest, released: 5.13.0, 2025-05-21
- Seen on: 10 (Lottie in any form)
- Gives: After Effects JSON animation
- Verdict: use where commercial use is allowed; last release 2025

## dotLottie web
- Licence: MIT [S746]
- Latest, released: 0.83.2, 2026-11-12
- Seen on: 10 (Lottie in any form)
- Gives: smaller Lottie container
- Verdict: use where commercial use is allowed

## Barba.js
- Licence: MIT [S747]
- Latest, released: 2.10.3, 2024-08-12
- Seen on: 1
- Gives: page transitions on multi-page sites
- Verdict: study only: view transitions replace it (website guide G32)
  [S712]; last release 2024

## Swup
- Licence: MIT [S748]
- Latest, released: 4.10.0, 2026-09-03
- Seen on: not matched
- Gives: page transitions and animated links
- Verdict: use where commercial use is allowed

## glTF Transform
- Licence: MIT [S749]
- Latest, released: 4.5.1, 2026-09-28
- Seen on: not matched
- Gives: prune, dedupe, Draco, Meshopt, KTX2, instance in the build [S715]
- Verdict: use where commercial use is allowed; our default asset pipeline

## meshoptimizer
- Licence: MIT [S750]
- Latest, released: 1.3.0, 2026-09-25
- Seen on: not matched
- Gives: mesh simplify and compress, decoder
- Verdict: use where commercial use is allowed

## Draco
- Licence: Apache-2.0 [S751]
- Latest, released: 1.5.9, 2026-10-16
- Seen on: not matched
- Gives: geometry compression decoder
- Verdict: use where commercial use is allowed

## gltfjsx
- Licence: MIT [S760]
- Latest, released: 6.5.3, 2024-11-04
- Seen on: not matched
- Gives: turns a glb into an r3f component
- Verdict: use where commercial use is allowed; last release 2024

## lil-gui
- Licence: MIT [S752]
- Latest, released: 0.21.0, 2025-10-12
- Seen on: not matched
- Gives: debug panel for tuning scenes
- Verdict: use where commercial use is allowed; development only, never shipped

## Tweakpane
- Licence: MIT [S762]
- Latest, released: 4.0.5, 2024-11-03
- Seen on: not matched
- Gives: debug panel
- Verdict: use where commercial use is allowed; npm field only, no licence file
  located

## three-mesh-bvh
- Licence: MIT [S753]
- Latest, released: 0.10.1, 2026-12-09
- Seen on: not matched
- Gives: fast picking and raycasting on dense meshes
- Verdict: use where commercial use is allowed; for configurator picking

## troika-three-text
- Licence: MIT [S754]
- Latest, released: 0.54.0, 2026-11-25
- Seen on: not matched
- Gives: crisp text in a scene, SDF
- Verdict: use where commercial use is allowed; test Arabic shaping before use

## Howler.js
- Licence: MIT [S755]
- Latest, released: 2.2.4, 2023-09-19
- Seen on: 3
- Gives: audio sprites and playback
- Verdict: study only: our builds use Web Audio (website guide G35);
  last release 2023

## Tone.js
- Licence: MIT [S756]
- Latest, released: 15.1.22, 2025-04-27
- Seen on: not matched
- Gives: synthesis and scheduling
- Verdict: use where commercial use is allowed

## r3f-scroll-rig
- Licence: ISC [S757]
- Latest, released: 8.15.0, 2024-12-04
- Seen on: not matched
- Gives: sync DOM elements with r3f meshes on scroll
- Verdict: use where commercial use is allowed; npm says ISC, file says MIT:
  both permissive

## three-globe
- Licence: MIT [S758]
- Latest, released: 2.45.7, 2026-11-30
- Seen on: not matched
- Gives: data globe
- Verdict: use where commercial use is allowed; only for globe-shaped ideas

## LYGIA shader library
- Licence: Prosperity License & Patron License (https://lygia.xyz/license)
  [S759]
- Latest, released: 1.4.1, 2026-02-07
- Seen on: not matched
- Gives: shader function library
- Verdict: reject for client work: Prosperity licence is non-commercial after a
  30-day trial; study the method only

## Spline runtime
- Licence: none declared on npm [S723]
- Latest, released: 2.0.248, 2026-12-11
- Seen on: not matched
- Gives: plays scenes made in the Spline editor
- Verdict: study only: no licence declared on npm, and the editor is a service;
  use only a client who holds a plan

## By verdict

- Use: three.js, React Three Fiber, drei, postprocessing, Rapier,
  cannon-es, Theatre.js, Motion, anime.js,
  PixiJS, Babylon.js, PlayCanvas, Rive, lottie-web, dotLottie, Swup,
  glTF Transform, meshoptimizer, Draco, gltfjsx, lil-gui, Tweakpane,
  three-mesh-bvh, troika-three-text, Tone.js, r3f-scroll-rig, three-globe.
- Study only: GSAP (owner rule 4dx), Spline runtime, and OGL, Barba
  and Howler (website guide G41).
- Reject: LYGIA for client work; Lenis and Locomotive Scroll in any
  build (they take over scroll).

Choice among these: see [recurring stacks](recurring-stacks-by-site-kind.md).

## Choosing

- **Use, study or reject**: use only a package whose licence file was
  read, whose last release is recent and whose gzipped size fits the
  budget; study only GSAP and the Spline runtime; reject LYGIA for
  client work.
- **Engine by idea**: three.js or R3F for a scene, a lone shader
  quad included; PixiJS for 2D; Babylon.js or PlayCanvas only
  when the client's team already works in them.
- **Physics**: Rapier for a visitor-driven pile; none for fixed motion.
- **Trap**: citing "seen on" counts as quality. They show use, not fit.
  Re-read each licence before a new project.
