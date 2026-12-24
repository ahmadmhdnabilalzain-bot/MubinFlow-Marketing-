# Open-source libraries for real-time 3D (unit W1)

Use when choosing a package for a 3D page or its build. Every entry has
the licence read from the repository's own LICENSE file or the package's
licence field, the last activity, what it gives, and a verdict. Nothing
is vendored: the build installs a pinned version and writes the licence
in the build file.

Verified: 2026-12-13. Licence texts were read from each repository's
default branch [S531]; versions, licence fields and last-publish dates
come from the npm registry [S530]. "Last activity" is the last npm
publish; where a project has no package the date was not readable,
because GitHub activity pages refuse this session's fetches, and the
entry says so. A package with no licence, a custom licence, AGPL or GPL
is refused until the managing-director agent settles (see the [open motion
stack](../../frameworks/open-motion-stack.md)).

Verdicts: **use** (commercial use allowed), **study** (read for method,
copy no code), **reject**. A verdict of use is about the licence:
`site_workspace` installs only its allowlist.

## Engines and the React layer

- **three.js** 0.187.0. MIT. Last publish 2026-10-30. The engine and all
  loaders (`GLTFLoader`, `DRACOLoader`, `KTX2Loader`) and examples.
  Verdict: use.
- **@react-three/fiber** 9.8.2. MIT. Last publish 2026-12-06. React
  renderer for three.js. Verdict: use.
- **@react-three/drei** 10.7.9. MIT. Last publish 2026-12-03. Helpers:
  `useGLTF`, `Environment`, `ContactShadows`, `OrbitControls`.
  Verdict: use (self-host its Draco decoders).
- **three-stdlib** 2.36.1. MIT. Last publish 2025-11-10 (older than its
  neighbours). Loaders and controls used by drei. Verdict: use as a
  dependency only; do not import it directly in new code.
- **Babylon.js** (`@babylonjs/core`) 9.39.0. Apache-2.0 (`license.md`).
  Last publish 2026-12-08. Full engine with inspector, node materials,
  physics and WebGPU. Verdict: use when the team needs those tools.
- **PlayCanvas engine** 2.24.4. MIT. Last publish 2026-12-12. Engine
  with a browser editor; its Gaussian-splat editor **SuperSplat** is
  MIT, no npm package, activity not read. Verdict: use; SuperSplat for
  splat clean-up.
- **@google/model-viewer** 4.4.0. Apache-2.0. Last publish 2026-10-09.
  A web component for one product with an AR button. Verdict: use for a
  single-product page that needs no configuration.
- **@splinetool/runtime** 2.0.248. No licence field, no licence file in
  the package. Last publish 2026-12-11. Plays Spline scenes. Verdict:
  reject until the managing-director agent settles; prototypes only. [S529]
- **@needle-tools/engine** 6.0.0-alpha.7. Custom licence: "not open
  source", commercial projects excluded. Verdict: reject. [S528]

## Effects, shaders and interaction

- **postprocessing** 6.39.6. Zlib licence (permissive, "as-is"). Last
  publish 2026-11-01. `EffectComposer`, bloom, SMAA, tone mapping.
  Verdict: use. [S521]
- **@react-three/postprocessing** 3.2.2. MIT. Last publish 2026-10-21.
  React wrapper of the above. Verdict: use; check its peer ranges
  against the pinned three.
- **three-custom-shader-material** 6.4.0. MIT. Last publish 2025-10-12.
  Extends a standard material with your shader code, an alternative to
  `onBeforeCompile`. Verdict: use after one version check.
- **lamina** 1.2.2. MIT. Last publish 2025-06-21. Layered shader
  materials. Verdict: study (stale).
- **realism-effects** 1.1.2. MIT. Last publish 2023-05-12. Screen-space
  reflections and global illumination for three. Verdict: study (stale,
  heavy for phones).
- **camera-controls** 3.1.2. MIT. Last publish 2025-11-17. Smooth
  camera transitions and fit-to-box. Verdict: use.
- **maath** 0.10.8. MIT. Last publish 2026-08-17. `damp` and easing
  helpers used in the pattern files. Verdict: use.
- **three-mesh-bvh** 0.10.1. MIT. Last publish 2026-12-09. Fast
  raycasting (measured 3.8 ms to 0.05 ms a ray on 268,800 triangles).
  Verdict: use. [S520]
- **three-gpu-pathtracer** 0.0.31. MIT. Last publish 2026-12-09.
  Path-traced renders in the browser. Verdict: use for poster stills in
  the build; study for live pages (experimental).
- **troika-three-text** 0.54.0. MIT. Last publish 2026-11-25. SDF text
  in the canvas. Verdict: use for Latin; test Arabic shaping by eye
  before any use. [judgment]
- **@pmndrs/uikit** 1.0.78. MIT-style text ("SEE LICENSE IN LICENSE").
  Last publish 2026-11-11. UI drawn inside the canvas. Verdict: study:
  canvas UI loses DOM accessibility and Arabic text layout is unproven.
- **@react-three/xr** 6.6.32. MIT-style text. Last publish 2026-10-13.
  WebXR and AR. Verdict: study (no UAE brief needs it yet).
- **@react-three/rapier** 2.2.0. MIT (repository file). Last publish
  2026-08-07. Physics for R3F over Rapier (`@dimforge/rapier3d-compat`,
  Apache-2.0). Verdict: use only where physics earns its weight.
- **zustand** 5.1.0. MIT. Last publish 2026-11-06. Small store for
  configurator state. Verdict: use.
- **leva** 0.10.1. MIT. Last publish 2025-10-31. Tweak panel for
  development. Verdict: use in development only; never ship.
- **detect-gpu** 5.0.70. MIT. Last publish 2025-02-26. GPU tier from a
  benchmark table fetched at run time (our judgement, not checked); self-host
  the table
  or use the tier probe in the three.js core file. Verdict: use with the
  table self-hosted.
- **gltfjsx** 6.5.3. MIT. Last publish 2024-11-04. Turns a .glb into an
  R3F component with typed parts. Verdict: use as a development aid.

## The asset pipeline

- **glTF Transform** (`@gltf-transform/*`) 4.5.1. MIT. Last publish
  2026-09-28. Scripting API and CLI used in the build script. Verdict:
  use. [S508]
- **meshoptimizer** 1.3.0. MIT. Last publish 2026-09-25. Geometry
  compression and simplification. Verdict: use.
- **Draco** (`draco3d`) 1.5.9. Apache-2.0. Last publish 2026-10-16.
  Geometry compression. Verdict: use.
- **basis_universal** (Basis Universal). Apache-2.0. npm 1.16.4-1,
  2025-08-24. Texture supercompression used by KTX2. Verdict: use.
- **KTX-Software** (`toktx`, Khronos). Apache-2.0 for its own files,
  many other licences per file under `LICENSES/` (REUSE-checked); no npm
  package, activity not read. Verdict: use as a build tool; read the
  per-file licence before redistributing any of it.
- **ktx2-encoder** 0.6.0. MIT. Last publish 2026-07-19. KTX2 encoding
  in Node and the browser; ran in the build script. Verdict: use. [S527]
- **sharp** 0.35.6. Apache-2.0 (package licence field). Last publish
  2026-11-28. Image decode, resize, WebP. Verdict: use.
- **glTF-Blender-IO** (Blender's glTF add-on). Apache-2.0
  (`LICENSE.txt`); no npm package, activity not read. The exported file
  is the client's work; the add-on keeps its own licence. Verdict: use.
- **glTF-Sample-Assets** (Khronos). Repository text CC-BY-4.0; each model
  has its own licence in its own README, and some are restricted.
  Verdict: study; use a model only after reading its licence line.

## What the verdicts add up to

Default stack: three.js (or R3F and drei), postprocessing, three-mesh-bvh,
maath, glTF Transform, meshoptimizer or Draco, ktx2-encoder. Hold back
anything with no licence text, stale shader add-ons, and canvas UI until
Arabic and accessibility are proven. Re-read this list before each new
project: the dates above are a snapshot.

## Choosing

- Core or R3F: three.js core for a single scene on a plain page; R3F
  and drei when the page around it is React.
- Compression: Meshopt or Draco with KTX2 textures from glTF
  Transform, self-hosted decoders; 1.5 MB is a starting point for one
  model, not a ceiling (the concept writes the scene's budget).
- Shaders: hold back stale add-ons and any package with no licence
  text.
- Trap: trusting the dates; they are a snapshot. Re-read the list
  before each project.
