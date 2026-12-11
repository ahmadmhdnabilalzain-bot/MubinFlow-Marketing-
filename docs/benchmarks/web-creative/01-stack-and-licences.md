# Creative web stack: what each tool is, its licence, its price

Read 2026-12-11. Rule from the brief: only MIT, ISC, BSD or Apache-2.0
may be a dependency; all else is "owner decision" with its cost.
Licence column is the npm `license` field [npm] unless noted.

## Dependencies we may use (permissive)

| Tool | Version | Licence | Price |
|------|---------|---------|-------|
| three | 0.187.0 | MIT | free |
| @react-three/fiber (R3F) | 9.8.2 | MIT | free |
| @react-three/drei | 10.7.9 | MIT | free |
| @react-three/postprocessing | 3.2.2 | MIT | free |
| lenis | 1.3.30 | MIT | free |
| lottie-web | 5.13.0 | MIT | free |
| @lottiefiles/dotlottie-web | 0.83.2 | MIT | free |
| @rive-app/canvas, webgl2 | 2.59.0 | MIT | free |
| @theatre/core, @theatre/r3f | 0.7.2 | Apache-2.0 | free |
| motion | 15.0.2 | MIT | free |
| @barba/core | 2.10.3 | MIT | free |
| swup | 4.10.0 | MIT | free |
| three-stdlib | 2.36.1 | MIT | free |
| troika-three-text | 0.54.0 | MIT | free |
| three-mesh-bvh | 0.10.1 | MIT | free |
| meshoptimizer | 1.3.0 | MIT | free |
| draco3d | 1.5.9 | Apache-2.0 | free |
| @gltf-transform/cli | 4.5.1 | MIT | free |
| ktx-parse | 2.0.0 | MIT | free |
| @google/model-viewer | 4.4.0 | Apache-2.0 | free |
| detect-gpu | 5.0.70 | MIT | free |
| stats-gl, stats.js, lil-gui | see npm | MIT | free |
| pixi.js | 8.23.0 | MIT | free |
| curtainsjs | 8.1.6 | MIT | free |

A free licence is not a free build: an engineer's hours and API cost
are what the price (API cost times five, 4ch) is built on.

## Not usable without an owner decision

| Tool | Licence read | If chosen |
|------|--------------|-----------|
| gsap 3.15.1, @gsap/react 2.1.2 | custom "no charge" | see below |
| postprocessing 6.39.6 | Zlib (permissive, unlisted) | $0; owner to allow |
| ogl 1.0.11 | Unlicense (public domain) | $0; owner to allow |
| @splinetool/runtime 2.0.242 and react-spline | none [npm] | see below |
| @theatre/studio 0.7.2 | AGPL-3.0-only | dev-time tool only |
| @pmndrs/assets 1.7.0 | CC0-1.0 (assets) | $0; owner to allow |
| locomotive-scroll 5.1.2 | MIT | not wanted: Lenis does it |

### GSAP (re-read of the licence page, 2026-12-11)

- gsap.com/pricing says GSAP is "100% free for all users, thanks to
  Webflow's support"; all plugins named there (ScrollTrigger,
  ScrollSmoother, Draggable, Inertia, Observer) are in the free set.
  Source: https://gsap.com/pricing/ , read 2026-12-11.
- The licence page still carries a plain-English summary that asks a
  business membership if end users are charged a fee, while the legal
  text lists Permitted Uses on any site by any entity and bars only
  tools that let people build visual animations without code and
  compete with Webflow. Webflow may end the licence at its discretion.
  Source: https://gsap.com/community/standard-license/ , 2026-12-11.
- The two texts on one page differ, and the licence is not on the
  allowed list. So: OWNER DECISION. Cost if adopted: $0 today, with
  the risk that terms change. The agency's service sells sites for a
  one-off fee and does not build an animation-builder tool, which fits
  the legal text as read [judgment]; counsel should confirm.
- Zero-risk alternative on the allowed list: Motion (MIT), CSS
  scroll-driven animation and View Transitions, plus Lenis and Theatre
  core. They cover most needs; ScrollTrigger pinning and SplitText are
  the things lost [judgment].

### Spline (re-read, search summaries)

- Free plan has no code export; exports start on a paid tier (about
  $25 a seat a month reported by reviews; check spline.design/pricing).
  Free web exports are watermarked; self-hosting is Enterprise only.
- The runtime packages state no licence on npm. Not usable: owner
  decision, cost about $25 a seat a month at reported prices.
- A scene built in Spline can instead be rebuilt in three or R3F.

### Rive (re-read)

- Runtimes MIT; "no runtime fees"; files keep working after export.
  Export of files is on paid plans (entry tier about $9 a seat a
  month reported). The Rive editor is a tool, not a dependency.
  Source: rive.app/runtimes and rive.app/pricing, search summary.

### Theatre.js (re-read, official README via search)

- `@theatre/core` and `@theatre/r3f` Apache-2.0 [npm]. `@theatre/studio`
  is AGPL-3.0 and is used only at design time; the shipped bundle
  includes only core. Using studio on the agent's own machine and
  never shipping it is the stated pattern; counsel to confirm.

## What each tool is for (senior view)

- **three** is the 3D engine. **R3F** puts it in React components;
  **drei** adds helpers (loaders, controls, text, environment).
  Use R3F when the site is a React app (Next.js); plain three for a
  single hero on a static page [judgment].
- **WebGPU.** web.dev (2025-11-25) says WebGPU is supported in Chrome
  and Edge 113+ (desktop), Android Chrome 121+ (Android 12+), Firefox
  141 (Windows) and 145 (macOS ARM), Safari 26. The MDN page still says
  "limited availability, not Baseline". three's WebGPURenderer falls
  back to a WebGL 2 backend; compute features do not fall back.
  Docs call it experimental (search summary, re-read).
  Build rule [judgment]: ship WebGLRenderer by default; WebGPU only
  where a client's piece needs compute and a WebGL path exists.
- **Shaders.** GLSL for WebGL (the pack has a helper and two examples:
  `tool-canvas-svg-webgl.md`); three's TSL compiles to WGSL or GLSL.
  Post-processing (bloom, depth of field, grain) is the costly part
  on phones: off below the mid tier.
- **Lenis** smooths scroll while keeping the native scroll position;
  from 1.3.26 it honours reduced motion by default (re-read). Pair
  with ScrollTrigger or Motion by feeding its scroll event.
- **Lottie** (small 2D loops), **Rive** (state-driven, interactive),
  **Spline** (designer-made 3D; paid), **Theatre.js** (timeline
  editor for three scenes; keyframes saved as JSON).
- **Page transitions.** CSS View Transitions first; Barba or Swup when
  the scene must persist across pages. Always an enhancement: a plain
  link must still work.

## Sources

[npm] https://registry.npmjs.org/<package>/latest, 2026-12-11.
web.dev/blog/webgpu-supported-major-browsers, read 2026-12-11 (read).
developer.mozilla.org/en-US/docs/Web/API/WebGPU_API, 2026-12-11 (read).
threejs.org/manual/en/webgpurenderer, search summary (re-read).
