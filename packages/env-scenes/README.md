# env-scenes

Nine real-time three.js environments for a hero or a section behind
text: sky and space, water and coast, desert terrain, an interior room,
an abstract shape field, wind-made dunes, a skyline avenue, a product
studio and an arcade of arches. Each has a time of day, a camera path
and a still fallback. Six lighting rigs and six material finishes light
and surface any of them.

## Use

```ts
import * as THREE from "three";
import { envRenderer, stillFallbackSvg } from "@payroll/marketing-env-scenes";

const r = envRenderer(THREE, canvas, "coast",
  { time: "dusk", form: "phone", accent: "#ff5a36" });
r.resize(cssWidth, cssHeight, devicePixelRatio); // pixel-budgeted
r.frame(seconds, scrollProgress);                // progress 0..1
const poster = r.still();                        // first view, no motion
```

- Families: `sky`, `coast`, `terrain`, `interior`, `abstract`, `dunes`,
  `skyline`, `studio`, `arcade`, and four staged sets built from a
  parts table (`src/sets.ts`): `oasis`, `creek`, `fort`, `gallery`.
- `rig`: `daylight` (the hour, default), `golden`, `overcast`,
  `softbox`, `moonlit`, `lamplit`. A rig replaces the hour's light whole
  (sun, fill, fog, rim); the hour then only places the sun's side.
- `finish`: `matte`, `satin`, `gloss`, `chrome`, `frosted`, `brushed`:
  the surface of the hero pieces (shapes, towers, vessel, arches).
  Mirror-like finishes get a baked reflection room in `envRenderer`.
- `time`: `dawn`, `noon`, `dusk`, `night`, or an hour 0..24; colours
  and sun are blended between keyframes.
- `form`: `phone` builds lighter geometry (under 40 000 triangles, a
  canvas under 600 000 pixels); `still` is the first view only.
- `rtl: true` mirrors the camera's sideways travel.
- `seed` rebuilds the same world; `accent` is a `#rrggbb` brand colour
  (the lamp, the buoy, the shapes).
- `stillFallbackSvg(family, options, w, h)` is a picture that needs no
  WebGL: for loading, no WebGL, reduced motion and data saving.
- `buildEnvironment(THREE, family, options)` gives the scene, camera
  and `update(seconds)` / `place(progress)` without a renderer.

## Checks

`pnpm --filter @payroll/marketing-env-scenes test` (the browser tests
need Chromium and skip without it), `typecheck`, and `live` (the proof
run: frames, four times of day and a 6 second phone clip per family,
under `lab/cap-map/web-a/cap-env-scenes`).
