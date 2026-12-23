# Parity audit: web-b (3D and immersive sites)

Audited 21 December 2026 for the brief W-PARITY-AUDIT (LEDGER 4vy). Slice:
docs/plan/cap-map/web-b.md. Branch claude/gap-parity-web-bc. Nothing here
judges a picture (4tr). No spend.

## How this was checked

- Every row the map marks MISSING or partial was looked up in the code
  (packages/, tools/lib/), org/web-blocks.json, the order runtime registry
  (tools/lib/web-runtime/registry.mjs) and the verification folder.
- Reach means an order can place it: a data-mf-block id in the catalogue, an
  adapter in the registry, and the real assembler accepting it
  (tools/lib/web-assemble.mjs).
- Run today: tools web-orders, web-assemble-fx, web-b-reach, web-b-adapters,
  web-gap-ban-fit-b, web-live-cursors, web-blocks: 52 pass, 0 fail.
  site-runtime vitest (src/fx and tests/web-b-*): 964 pass, 2 skipped, 0 fail.
- Static rows the map marks CODE or STARTER were not re-audited; the brief
  covers MISSING, PARTIAL and gap rows.
- The cap-map is stale: all 17 build units named in it (cm-b-*) have merged
  and have a proof file. Two later rows were found in the proofs' own 'left
  open' lines (I07b, A05b) and one in the page policy (I02).

## Table

| id | technique | verdict | evidence | unit |
| --- | --- | --- | --- | --- |
| L03 | LUT grade, dither, reflections | BUILT | post-grade | - |
| L06 | Morph and skinned clips on scroll | BUILT | clip-scrub | - |
| L10 | Fluid simulation under pointer | BUILT | fluid-ink | - |
| L11 | Video texture on a 3D screen | BUILT | screen-device | - |
| L13 | Intro loader, real progress | BUILT | loader-intro | - |
| L17 | Strand (hair) simulation | BUILT | strands-hair | - |
| L18 | WebXR try-on (named only) | BUILT | ar-viewer | - |
| I02 | KTX2 textures | BUILT-UNREACHED | ktx2-model | parity-ktx2-reach |
| I04 | MSDF text and numbers in 3D | BUILT | msdf-text | - |
| I05 | Fog, god rays, smoke ribbons | BUILT | atmos-hero | - |
| I06 | Stencil portal, scene in scene | BUILT | portal-scene | - |
| I07 | Exploded product, outline | BUILT | explode-product | - |
| I07b | Cage, per-part hover | MISSING | E:I07b | parity-explode-hover |
| I08 | Shattered shards | BUILT | shatter-shards | - |
| I10 | Sound cues, ambient bed | BUILT | audio-bed | - |
| A03 | Multi-stop scroll keyframe groups | BUILT | keys-scroll | - |
| A05 | Alpha product loops (webm, mov) | BUILT | alpha-loop | - |
| A05b | HEVC alpha .mov made by us | MISSING | alpha-loop | parity-alpha-hevc |
| A06 | Adaptive HLS films | BUILT | hls-film | - |
| A07 | AR Quick Look (usdz) | BUILT | ar-viewer | - |

The evidence cell is the catalogue block id, or E:id where there is none. Full
evidence follows.

## Evidence by id

- L03 LUT grade, dither, reflections: Code
  packages/site-runtime/src/web-b/post/{index,lut,dither,reflect}.ts, mount
  buildGradedPost. Order path: block post-grade, adapter media/hero.ts
  postGrade (tools/lib/web-runtime/registry.mjs). Tests:
  packages/site-runtime/tests/web-b-post.test.ts,
  packages/site-runtime/tests/web-b-post.browser.test.ts,
  packages/site-runtime/tests/post-chain.test.ts, tools/web-orders.test.mjs.
  Proof: docs/verification/cm-b-post.txt. I13 (blue-noise dither) is the same
  unit.
- L06 Morph and skinned clips on scroll: Code
  packages/site-runtime/src/web-b/clip/. Order path: block clip-scrub, adapter
  media/scene.ts clip. Tests: packages/site-runtime/tests/web-b-clip.test.ts
  (+ browser), tools/web-orders.test.mjs, tools/web-assemble-media.test.mjs.
  Proof: docs/verification/cm-b-clip.txt.
- L10 Fluid simulation under pointer: Code
  packages/site-runtime/src/web-b/fluid/{solver,glsl,index}.ts. Order path:
  block fluid-ink, adapter fluid.ts fluidInk. Tests:
  packages/site-runtime/tests/web-b-fluid.test.ts (+ browser),
  tools/web-assemble.test.mjs, tools/web-assemble-maker.test.mjs. Proof:
  docs/verification/cm-b-fluid.txt. Half of I16 (advected smoke) is this
  solver.
- L11 Video texture on a 3D screen: Code
  packages/site-runtime/src/web-b/screen/. Order path: block screen-device,
  adapter media/scene.ts screen. Tests:
  packages/site-runtime/tests/web-b-screen.test.ts (+ browser),
  tools/web-assemble-media.test.mjs. Proof: docs/verification/cm-b-screen.txt.
- L13 Intro loader, real progress: Code
  packages/site-runtime/src/web-b/loader/. Order path: block loader-intro,
  adapter web-b/loader.ts loaderIntro. Tests:
  packages/site-runtime/tests/web-b-loader.test.ts (+ browser),
  tools/web-b-adapters.test.mjs. Proof: docs/verification/cm-b-loader.txt.
- L17 Strand (hair) simulation: Code
  packages/site-runtime/src/web-b/strands/{verlet,dome,render,index}.ts. Order
  path: block strands-hair, adapter media/strands.ts strands. Tests:
  packages/site-runtime/tests/web-b-strands.test.ts (+ browser),
  tools/web-orders.test.mjs. Proof: docs/verification/cm-b-strands.txt.
- L18 WebXR try-on (named only): Same block as A07: model-viewer with AR
  button. Order path: adapter web-b/ar.ts arViewer, build step checks the
  model. Tests: packages/site-runtime/tests/web-b-ar.test.ts,
  tools/web-b-reach.test.mjs. Device AR was not run
  (docs/verification/cm-b-ar.txt says so). No AR claim where unsupported.
- I02 KTX2 textures: Code ap/ktx2.ts and
  packages/site-runtime/src/web-b/ktx2/. Block ktx2-model is placeable and
  Meshopt models draw. A model with KTX2 textures needs the Basis transcoder,
  which needs unsafe-eval; no page may carry it, so the adapter serves the
  plain copy (tools/web-ktx2-page.test.mjs states this). toktx is absent here;
  encoder tests skip. Proof: docs/verification/cm-b-ktx2.txt.
- I04 MSDF text and numbers in 3D: Code asset-pipe/src/msdf-atlas.ts and
  packages/site-runtime/src/web-b/msdf/. Own atlas generator (no external
  binary). Order path: block msdf-text, adapter web-b/msdf.ts msdfText, build
  step makes atlas and shaping table. Tests:
  packages/site-runtime/tests/web-b-msdf.test.ts,
  packages/asset-pipe/tests/msdf-atlas.test.ts, tools/web-b-reach.test.mjs.
  Proof: docs/verification/cm-b-msdf.txt.
- I05 Fog, god rays, smoke ribbons: Code
  packages/site-runtime/src/web-b/atmos/{fog,rays,ribbons,index}.ts. Order
  path: block atmos-hero, adapter media/hero.ts atmosHero. Tests:
  packages/site-runtime/tests/web-b-atmos.test.ts (+ browser),
  tools/web-orders.test.mjs. Proof: docs/verification/cm-b-atmos.txt. Other
  half of I16.
- I06 Stencil portal, scene in scene: Code
  packages/site-runtime/src/web-b/portal/. Order path: block portal-scene,
  adapter media/scene.ts portal. Tests:
  packages/site-runtime/tests/web-b-portal.test.ts (+ browser),
  tools/web-orders.test.mjs. Proof: docs/verification/cm-b-portal.txt.
- I07 Exploded product, outline: Code
  packages/site-runtime/src/web-b/explode/{parts,outline,index}.ts. Order
  path: block explode-product, adapter media/scene.ts explode. Tests:
  packages/site-runtime/tests/web-b-explode.test.ts (+ browser),
  tools/web-assemble-media.test.mjs. Proof:
  docs/verification/cm-b-explode.txt.
- I07b Cage, per-part hover: The map names a cage mesh and per-part highlight.
  docs/verification/cm-b-explode.txt says: 'the cage and part-by-part
  highlight on hover are not built'. grep of explode/ finds no hover or cage
  code.
- I08 Shattered shards: Code asset-pipe/src/fracture.ts and
  packages/site-runtime/src/web-b/shatter/. Order path: block shatter-shards,
  adapter media/scene.ts shatter. Tests:
  packages/site-runtime/tests/web-b-shatter.test.ts (+ browser),
  tools/web-orders.test.mjs. Proof: docs/verification/cm-b-shatter.txt.
- I10 Sound cues, ambient bed: Code
  packages/site-runtime/src/web-b/audio/{bank,cues,index}.ts. Silent until a
  visible toggle. Order path: block audio-bed, adapter web-b/audio.ts
  audioBed, build step makes files and manifest. Tests:
  packages/site-runtime/tests/web-b-audio.test.ts (+ size, browser),
  tools/web-b-reach.test.mjs. Proof: docs/verification/cm-b-audio.txt. Real
  cues come from the sound tool.
- A03 Multi-stop scroll keyframe groups: Code
  packages/site-runtime/src/web-b/keys/{spec,group,index}.ts. Order path:
  block keys-scroll, adapter web-b/keys.ts keysScroll. Tests:
  packages/site-runtime/tests/web-b-keys.test.ts (+ browser),
  tools/web-b-adapters.test.mjs. Proof: docs/verification/cm-b-keys.txt.
- A05 Alpha product loops (webm, mov): Code packages/edit/src/web-alpha.ts and
  packages/site-runtime/src/web-b/alpha/. VP9 alpha webm is made; the picker
  falls to the image sequence for browsers without it. Order path: block
  alpha-loop, adapter media/film.ts alpha. Tests:
  packages/site-runtime/tests/web-b-alpha.test.ts (+ review, browser),
  packages/edit/tests/web-alpha.test.ts, tools/web-orders.test.mjs. Proof:
  docs/verification/cm-b-alpha.txt.
- A05b HEVC alpha .mov made by us: docs/verification/cm-b-alpha.txt: 'a real
  HEVC alpha encode [is] not testable here'. The mov prop exists but no step
  makes the file. No Linux ffmpeg encoder writes HEVC with alpha (needs
  Apple's encoder).
- A06 Adaptive HLS films: Code packages/edit/src/hls-pack.ts and
  packages/site-runtime/src/web-b/hls/. Order path: block hls-film, adapter
  media/film.ts hls. Tests: packages/site-runtime/tests/web-b-hls.test.ts (+
  review, browser), packages/edit/tests/hls-pack*.test.ts,
  tools/web-assemble-media.test.mjs. Proof: docs/verification/cm-b-hls.txt.
  Safari native HLS not run.
- A07 AR Quick Look (usdz): Code
  packages/site-runtime/src/web-b/ar/{button,claims,bundled,index}.ts
  (model-viewer 4.4.0 bundled, not a CDN). Order path: block ar-viewer,
  adapter web-b/ar.ts arViewer. Tests:
  packages/site-runtime/tests/web-b-ar.test.ts (+ browser),
  tools/web-adapters-markup.test.mjs, tools/web-b-reach.test.mjs. Proof:
  docs/verification/cm-b-ar.txt. No phone run.

## Build units (for MISSING and BUILT-UNREACHED)

Group G1 shares tools/lib/web-runtime/media/scene.ts (different exports), so
  its two units run one after the other by one worker. parity-alpha-hevc
  touches no file.

### parity-ktx2-reach (about 3 h) closes I02

Files: packages/site-runtime/src/web-b/ktx2/worker.ts (new, a same-origin
  worker that transcodes without eval), loader.ts,
  tools/lib/web-runtime/media/scene.ts (ktx2 export only),
  tools/web-parity-ktx2.test.mjs (new). Order path: ktx2-model on a page whose
  CSP keeps worker-src self and wasm-unsafe-eval, never unsafe-eval. Test: a
  model with ETC1S and UASTC textures loads with no CSP violation and the
  renderer reports a compressed format; refusing falls back to the plain copy
  with a reason. Free proof: Chromium on an assembled page, texture format
  read back, file in docs/verification/parity-ktx2-reach.txt. Needs toktx
  (KTX-Software, Apache-2.0) in the runner image to make the fixture; without
  it the unit cannot be proved and must stop and say so. Risk: the Basis build
  may need eval; if so record that and keep the plain copy, then close the row
  as DEFERRED with the finding.

### parity-explode-hover (about 2.5 h) closes I07b

Files: packages/site-runtime/src/web-b/explode/hover.ts (new),
  explode/index.ts, parts.ts, the explode-product descriptor in
  packages/site-runtime/src/web-b/catalogue-*.ts (a hover prop),
  tools/lib/web-runtime/media/scene.ts (explode export only),
  tools/web-parity-explode.test.mjs (new). Order path: explode-product with
  hover true. Test: a ray on a made multi-part model lights one named part and
  dims the rest; touch devices tap; reduced motion shows no pulse; a model
  with no named parts still refuses. Free proof: Chromium, three hover points,
  pixel difference filed in docs/verification/parity-explode-hover.txt. Runs
  after parity-ktx2-reach (same scene.ts).

### parity-alpha-hevc (blocked) closes A05b

No encoder exists in the Linux runner, so no free proof can be made here.
  Recommend the lead accepts the VP9 and image-sequence ladder as the parity
  floor (Safari plays the sequence) and closes the row as an exception with
  that finding. If the owner wants native HEVC alpha, it needs a macOS encode
  step, which is a spend and hosting decision, not a worker unit.

## Counts

Rows audited 20: BUILT 17, BUILT-UNREACHED 1, MISSING 2. BARRED 0. DEFERRED 0.
The map said 18 rows were missing or partial. Today 17 of the 20 rows are
BUILT with an order path, one (I02) is built but its textures do not reach an
assembled page, and the proofs add two open sub-rows.
