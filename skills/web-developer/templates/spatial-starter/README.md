# Spatial starter

A Vite + React + TypeScript project for spatial WebGL pages. Start a
live 3D hero from here, never from a blank HTML page (a brand page
may instead take film or 3D made in advance, 5bb). The demo floats one
supplied 3D model (ours is a stand-in that the build refuses until you
replace it), with native scroll driving the camera along Z. No object
is built from shapes.

Stack, exact pins: three 0.187.0, @react-three/fiber 9.8.2,
@react-three/drei 10.7.9, @react-three/postprocessing 3.2.2,
postprocessing 6.39.6, motion 12.23.24, React 19.2.0, Vite 7.2.2.
No GSAP (banned, LEDGER 4dx).

## Run

```sh
npm install
npm run dev        # http://localhost:4801
npm run build      # production build into dist/ (Vite base ./)
npm run shots      # 1440 and 375 at scroll 0, 50, 100 into shots/
npm run fps        # frames per second at three scroll positions
node tools/check-modes.mjs   # no-WebGL, reduced motion, RTL
```

URL switches for testing: `?quality=low|medium|high`, `?lang=ar`,
`?motion=reduce`, `?webgl=off`.

## Map of the modules

| # | Module | Files |
|---|--------|-------|
| 1 | Canvas shell | `src/shell/` |
| 2 | ScrollRig | `src/scroll/`, stops in `src/config.ts` |
| 3 | Materials | `src/materials/` |
| 4 | Lighting | `src/lighting/Lights.tsx` |
| 5 | Interaction | `src/interaction/` |
| 6 | Type overlay | `src/type/`, copy in `src/copy.ts` |
| 7 | Post | `src/post/Post.tsx` |
| 8 | Subject model | `src/scene/ModelSubject.tsx` |
| 9 | Reduced motion | `src/motion/reduced.ts` |
| - | Demo scene | `src/scene/` (edit this to change the subject) |

Rule of thumb: a build edits `src/scene/`, `src/config.ts`,
`src/copy.ts` and `src/styles.css`. The modules stay as they are.

## 1. Canvas shell

`CanvasShell` fills the viewport. Pixel ratio is clamped to [1, 2] in
`quality.ts` (`setDpr`). The frameloop is `never` while the tab is
hidden and `demand` under reduced motion. drei `PerformanceMonitor`
calls `stepQuality(-1)` on decline and `+1` on incline, and nudges the
pixel ratio. When WebGL is missing (or the canvas throws) the shell
shows `Fallback`: a composed still with real alt text from `copy.ts`.
The stills are not shipped: the order supplies them. With the real
model in place, run `npm run shots` and copy `shots/1440-0.jpg`
and `shots/375-0.jpg` to `public/stills/hero-desktop.jpg` and
`hero-phone.jpg`.

## 2. ScrollRig

`scrollStore` holds `progress` (0..1) and `velocity`; native scroll fills it.
Declare sections as depth stops in `STOPS` (`src/config.ts`): each has
a scroll position `at`, a camera point and an aim point. `useCameraRail`
builds CatmullRom curves through them and damps toward the sampled
point with `MathUtils.damp`. Add a stop, and the rail, the overlay and
the page height follow. Read scroll inside `useFrame` with
`scrollStore.get()`; never put it in React state.

## 3. Materials

```tsx
<GlassMaterial preset="crystal" />   // or "frosted", "tinted"
<BrushedMetal color="#e4e7ec" />
```

Glass sample count and resolution follow the quality level. Each glass
mesh renders the scene again: keep three or fewer on screen.
`applyDisplacement(material, uniforms)` adds noise vertex displacement
driven by time and pointer to any standard material, such as the
one on a supplied model. Update `uniforms.uTime` and `uniforms.uPointer`
in `useFrame`. Do not use it on `MeshTransmissionMaterial`, which has its
own compile hook.

## 4. Lighting

`<Lights />` loads the Poly Haven HDRI (CC0, `public/hdr`, licence in
`public/LICENCE.txt`) and a `PointerSpot` that glides across the scene
with the pointer. Swap the HDRI by changing `HDRI` in `Lights.tsx`.

## 5. Interaction

- `useTilt(max)`: ref for a group; damped spring with inertia toward the
  pointer. Tune stiffness and damping with the extra arguments.
- `<Magnetic href className>`: link pulled toward the pointer.
- `<Cursor />`: dot plus ring, `mix-blend-mode: difference`, grows over
  `[data-cursor]`, absent on touch (`(hover: none)`).

## 6. Type overlay

`Overlay` renders one section per stop in a fixed layer. Headlines use
`clamp(3rem, 8vw, 9rem)` and `mix-blend-mode: difference`. `SplitLines`
reveals declared lines with Motion; give a line index in `fit` (see
`copy.ts`) to scale it to the full width (`useFitWidth`). Layout uses
logical properties only. Arabic: `html[dir="rtl"]` switches
`--font-display` to `--font-arabic`; replace
`public/fonts/arabic-variable.woff2` to change the face.

## 7. Post

One switch: `qualityStore` level. `low` has no composer, `medium` has
grain and vignette, `high` adds bloom. Do not add effects without
dropping another.

## 8. Subject model

`src/scene/ModelSubject.tsx` loads `public/models/stand-in.glb`. Put the
supplied model (with its record) in `public/models`, point `MODEL` at
it and delete the stand-in: the build refuses a page that holds it.
Lettering is real type in the overlay, never a glyph extruded in code
(a supplied or generated letter model is a model: see cap-layoutsys).

## 9. Reduced motion

`useReducedMotion()` (and `isReducedMotion()` inside frame loops). The
camera stays at the first stop, the canvas renders on demand, scroll is
off, reveals are skipped, and the headlines stack as normal page flow
over the fixed still.

## Debugging

- Black canvas: open the console; check `public/hdr` loads (404s).
- Slow: add `?quality=low`; if that is fast, the cost is glass or post.
- Model missing: the file must load (Network tab).
- Type misaligned in Arabic: lines are declared, not measured; edit
  `copy.ts` so each line is short.
- Software GL gives 1 to 10 fps: judge fps on a GPU, else mark it
  UNVERIFIED (no real handsets are held).
