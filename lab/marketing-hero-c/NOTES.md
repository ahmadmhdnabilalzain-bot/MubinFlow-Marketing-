# Hero lab C: one gate, 31 strands

## The concept in 5 lines

1. The hero shows the product's one promise as a single object: **a
   glass gate**. 31 strands, one per specialist, enter it as tangled,
   restless work and leave it as 31 straight, orderly lines.
2. Nothing leaves the gate until the client approves; scrolling moves
   the story through plan, make, approve, and the gate stamps a tick.
3. The headline is real HTML text and the first thing painted; the
   scene is a lazy layer that arrives after it.
4. The idea is the brand line made visible: "31 specialists. Your
   final say." The count is literal, the gate is the final say.
5. The same geometry is a static SVG poster (the fallback), so the
   page is complete before, and without, WebGL.

## Why it beats the obvious routes

- **Cards on a desk** is a product screenshot in 3D. It shows an
  interface, not an idea, and every SaaS hero uses it.
- **A network of 31 nodes** is the stock AI picture. Nodes and edges
  say "connected", not "approved", and 31 dots cannot show where the
  client's decision sits.
- **This route** keeps one object and one gesture. The gate is the
  only place the client appears, so the page sells the one thing that
  separates this agency: the client's final say. It is also cheap to
  draw (31 ribbons and one fullscreen pass), which keeps the first
  paint and the phone safe, and it reads in Arabic with the flow
  mirrored (the work enters from the right).

## Techniques

- three.js 0.178, raw (no R3F) (src/scene.js): One scene, no React cost.
- 31 ribbons built in the vertex shader (src/shaders.js): Constant pixel
  width, no CPU per frame, 13.7k vertices.
- Render target, then one glass pass (src/gate.glsl.js): Refraction, chromatic
  split and bloom in one fullscreen shader.
- Bloom from the mip chain (`textureLod`) (same): Glow without a
  post-processing library.
- SDF glass slab, rim light, sweep, tick stamp (same): Looks like material,
  costs a few maths ops.
- Pointer bends the strands, hover and click pulse the gate (`scene.js`,
  `main.js`): the visitor touches the work.
- GSAP ScrollTrigger drives the 5 beats (src/scroll.js): Scroll story over a
  sticky frame, no pinning jank.
- Lenis smooth scroll, magnetic buttons (src/scroll.js): Feel, loaded on first
  intent only.
- Adaptive pixel ratio, frame-time guard (scene.js): Steps down, then falls
  back to the poster.
- Portrait mode turns the flow vertical (shader uniform `uPortrait`): the gate
  is a horizontal bar on a phone.
- RTL mirrors the flow (uniform `uDir`, CSS): Real right-to-left, not a
  flipped screenshot.
- One generator for both languages (scripts/gen-pages.mjs): `/en/` and `/ar/`
  from one content file.

Palette: ink #10151c, paper #f4f6f8, viridian #0b6b57 (light
surfaces), mint #4fbfa3 (dark-mode accent), grey ramp. The shader
colours are mint and paper only. Wordmarks are copied unaltered from
`origin/claude/site-design` (`public/brand/`). Type: IBM Plex Sans and
IBM Plex Sans Arabic, self-hosted woff2 (latin 400/600, arabic 400/600),
two preloaded per language.

## Configurable pieces

- Sign-up URL: `site.config.json` (`signupUrl`), or the `SIGNUP_URL`
  environment variable at build time. The value there is a placeholder.
- Prices link goes to `#prices`, the section under the hero.
- URL flags for testing: `?scene=force` (run the scene on a software
  renderer), `?scene=off` (poster only).

## Fallback ladder

1. Scene (WebGL2, a real GPU).
2. Scene at a lower pixel ratio (frame time over 34 ms for 45 frames,
   steps to 0.75).
3. The designed poster: the same 31 strands and the gate as inline SVG,
   rotated for portrait and mirrored for Arabic. Used when: reduced
   motion, no WebGL2, a software renderer (SwiftShader, llvmpipe),
   Save-Data, very low memory, a lost context, or sustained slow frames.
   In those cases **zero three.js bytes** are fetched.
4. Reduced motion also swaps the sticky story for a plain stacked
   layout (the three beats are listed under the hero).
5. No JavaScript: the page is the poster plus all text and both buttons.

## Measured numbers

Method: `skills/web-developer/playbooks/measure-in-sandbox.md`.
Lighthouse 12.6.1, emulated phone (Moto G Power, 4x CPU slowdown,
simulated slow 4G), headless Chromium 1243 from `/opt/pw-browsers`,
`vite preview` on localhost, three runs each. Lab numbers, not field.

- `/en/`, poster path: LCP 1285, 1303, 1280 (median 1285) ms; CLS 0.0000; TBT
  62, 58, 78.
- `/ar/`, poster path: LCP 1730, 1726, 1727 (median 1727) ms; CLS 0.0002; TBT
  14, 389, 144.
- `/en/?scene=force`, scene loaded: LCP 1325, 1296, 1289 ms; CLS 0.0001; TBT
  see below.
- `/ar/?scene=force`, scene loaded: LCP 1809 (1 run) ms; CLS 0.0002; TBT see
  below.

- The LCP element is the paragraph under the headline in every run:
  text, not the canvas. Gate: 2.5 s. Passed with margin on both
  languages. CLS gate 0.1: passed (at most 0.0002).
- Arabic LCP is about 0.45 s later than English: the Arabic face
  (about 43 KB) is the long pole; the swap is metric-matched, so CLS
  stays at 0.0002.
- **TBT with the scene running is 89 to 140 s in this sandbox.** That
  is SwiftShader, a CPU software renderer, drawing every frame on the
  main thread under 4x throttling. It says nothing about a real GPU
  and is reported only so nobody reads the poster-path TBT as the
  scene's. Production never takes this path: a software renderer is
  detected and gets the poster (that is why the default rows above
  have a low TBT). TBT on a real phone GPU is **unmeasured**.
- First-load transfer (EN): HTML 6.6 KB gz, CSS 2.5 KB gz, JS 1.7 KB
  gz, two fonts 46 KB. After load and on first intent: `scroll.js`
  (GSAP, ScrollTrigger, Lenis) 50 KB gz. Only if the device passes the
  gate: `scene.js` (three.js, tree-shaken) 120 KB gz.
- Scene cost, by construction: 31 ribbons, 13,702 vertices, 13,640
  triangles, one render target (full size, mipmapped), two draw calls
  a frame. Pixel ratio capped at 1.75 (1.5 on coarse pointers).
- Arabic: `text-hygiene.mjs` returned CLEAN, `dialect-markers.mjs`
  returned "avoid 0; gulf support 0; no blocking marker".

## Files

- `shots/en-<w>.jpg`, `shots/ar-<w>.jpg` for w in 320, 375, 414, 768,
  1024, 1280, 1440, 1920 (first screen, scene running).
- `shots/motion-1440.webm` (9.5 s), `shots/motion-375.webm` (7.8 s):
  scroll through all five beats with a pointer sweep. Recorded on a
  software renderer, so the frame rate in the video is low (about 10
  fps); on a GPU it runs at the display rate.
- `scripts/shots.mjs` reproduces all of them (`stills`, `video`).

## Honest weak points

- Never run on a real GPU or a real phone. Every frame here came from
  SwiftShader. Frame time, heat and battery on a mid Android phone are
  unknown; the adaptive pixel ratio and the poster fallback are the
  safety net, not a measurement.
- The glass is faked (a signed-distance slab, refraction by offsetting
  the scene texture), not a physical transmission material. It reads as
  glass from a distance; close up it is a capsule with a bright rim.
- At 320 px the buttons sit on top of the gate. Readable, not elegant.
- The reduced-motion layout works but is plainer than the scene by
  design; the poster slab is close to, not identical with, the live one.
- Only a hero and a prices band exist. There is no second section that
  carries the pitch past the first screen.
- The sign-up URL is a placeholder (`site.config.json`).
- The pack's motion rule says GSAP is not used (LEDGER 4dx); the brief
  for this lab asked for ScrollTrigger, so it is used here.
- A shared preview on port 4173 was in use by another process at the
  start; this project previews on 4373. One `pkill` of a preview on
  4173 was run before that was clear.
