# Capability map: web-b (3D and immersive websites)

Group web-b: Lusion (lusion.co and labs.lusion.co), Igloo (igloo.inc)
and Apple product pages with scroll-driven 3D and video (airpods-pro
read in full, iphone page read). Studied 20 December 2026 under
LEDGER 4vy: capability first, no judging (4sm, 4tr).

## How this was read

- Public pages only: `tools/web.mjs read --render`, plus the pages' own
  public JS bundles fetched with `curl` (no sign-in, no bypass).
  Fingerprints are counts of API names and asset names in those files.
- Bundles read: lusion.co `hoisted.*.js`, labs.lusion.co `index.*.js`,
  igloo.inc `index-*.js` and its lazy `App3D-*.js` (three.js r165),
  apple.com airpods-pro `head.built.js`, `main.built.js` and the HTML.
- Not seen: no motion capture (`tools/capture.mjs --video`) was run, so
  nothing here says how smooth anything looked. Lusion's project pages
  and Igloo's inner chapters were not opened. A count is a hint, never
  proof: a name such as `bloom` can sit in bundled library code. A row
  says "named" where only a name was seen.
- Nothing of theirs is copied. This records technique only.

## Status words

- CODE: a typed block or tool in `packages/` that a maker calls from an
  order (`mount*`, asset-pipe, edit, scene-kit).
- STARTER: a runnable starter or lab with a proof in `skills/web-
  developer/templates` or `lab/`; the web-developer maker builds from it.
- MISSING: no code, no starter, or a recipe never run. Each has a unit
  below. A row marked partial in the notes has part of it already.

Short forms: `sr` = packages/site-runtime/src, `ap` = packages/asset-
pipe/src, `wd` = skills/web-developer/templates. Rivals: L Lusion and
Labs, I Igloo, A Apple.

## Technique table

| id | technique | rival | ours | proof |
| --- | --- | --- | --- | --- |
| L01 | reel hero with poster, phone file | L | CODE sr/hero3d.ts | P1 |
| L02 | bloom and depth of field | L | CODE sr/shaders/post.ts | P1 |
| L03 | LUT grade, dither, reflections | L | MISSING cm-b-post | - |
| L04 | GPU compute particles, curl noise | L | CODE sr/gpu/field.ts | P1 |
| L05 | instanced fields, pointer springs | L | CODE sr/scenes/grid.ts | P1 |
| L06 | morph and skinned clips on scroll | L | MISSING cm-b-clip | - |
| L07 | refraction, transmission glass | L I | CODE sr/scenes/glass.ts | P1 |
| L08 | studio and matcap materials, baked | L I | STARTER wd hero-glass | lab |
| L09 | raymarched SDF shapes | L | CODE site-shaders fx-blob | test |
| L10 | fluid simulation under pointer | L I | MISSING cm-b-fluid | - |
| L11 | video texture on a 3D screen | L I | MISSING cm-b-screen | - |
| L12 | page change, persistent scene | L | STARTER wd cap-transitions | lab |
| L13 | intro loader with real progress | L | MISSING cm-b-loader | - |
| L14 | cursor, tilt, image hover warp | L | CODE sr/interact/*.ts | test |
| L15 | Catmull-Rom camera flight | L | CODE sr/scenes/camera-path.ts | P1 |
| L16 | smooth scroll | L | CODE sr/smooth-scroll.ts | test |
| L17 | strand (hair) simulation, named | L | MISSING cm-b-strands | - |
| L18 | WebXR try-on, named only | L | MISSING cm-b-ar | - |
| L19 | rigid-body toys, weak | L | STARTER wd cap-physics | lab |
| L20 | image planes synced to DOM | L | STARTER wd domgl | lab |
| I01 | Draco and meshopt meshes | I | CODE ap/optimise.ts | P2 |
| I02 | KTX2 textures and loader | I | MISSING cm-b-ktx2 (partial) | P2 |
| I03 | HDR or EXR image light | I | STARTER wd spatial-starter | lab |
| I04 | MSDF text and numbers in 3D | I | MISSING cm-b-msdf | - |
| I05 | fog, god rays, smoke ribbons | I | MISSING cm-b-atmos | - |
| I06 | stencil portal, scene in scene | I L | MISSING cm-b-portal | - |
| I07 | exploded product, cage, outline | I | MISSING cm-b-explode | - |
| I08 | shattered shards | I | MISSING cm-b-shatter | - |
| I09 | chaptered scroll, pinned scenes | I | CODE sr/scroll-timeline | test |
| I10 | sound cues, ambient bed | I | MISSING cm-b-audio (tones only) | - |
| I11 | caustics and bokeh | I | CODE shader-library water | test |
| I12 | mountain and ground meshes | I | CODE scene-kit/src/terrain | test |
| I13 | blue-noise dithered gradients | I | in cm-b-post | - |
| I14 | mesh-sampled intro particles | I | CODE sr/scenes/particles.ts | P1 |
| I15 | 3D chunk loaded late | I | CODE sr/hero3d.ts | test |
| I16 | advected smoke field | I | in cm-b-fluid, cm-b-atmos | - |
| I17 | baked light textures | I | STARTER wd blender-products | lab |
| A01 | video scrubbed by scroll | A | STARTER lab/cap-scrollseq | lab |
| A02 | canvas image sequence scrub | A | CODE sr/scroll/sequence.ts | P3 |
| A03 | multi-stop scroll keyframe groups | A | MISSING cm-b-keys | - |
| A04 | sticky pinned media | A | CODE sr/scroll/pin.ts | test |
| A05 | alpha product loops mov/webm | A | MISSING cm-b-alpha | - |
| A06 | adaptive HLS films | A | MISSING cm-b-hls | - |
| A07 | AR Quick Look usdz | A | MISSING cm-b-ar | - |
| A08 | bandwidth ladder, phone swap | A | CODE sr/capabilities.ts | test |
| A09 | CGI studio product film | A | CODE packages/edit blender-tpl | lab |
| A10 | large type, line, clip reveals | A | CODE sr/scroll/kinetic.ts | test |
| A11 | inline media keyframes, captions | A | STARTER wd cap-a11y | lab |

Proof key. P1: `lab/cap-map/web-b/scenes.en-*.jpg`, the site-runtime
scenes demo built and driven in Chromium (particle field at 30 per cent
scroll, ring tunnel from the camera path at 60). P2: `lab/cap-map/
web-b/asset-pipe-run.txt` and `assets/`, three GLBs through Draco, all
within budget; its KTX2 request falls back to webp because `toktx` is
absent. P3: `scroll.en-*.jpg`, the sequence and pin page at three
stops. "test" means package tests exist; "lab" means a lab or starter
run filed by an earlier unit and found, not re-run. No picture is
judged. Spend: fal USD 0.

## Counts

Seen 48. Have 28 (CODE 20, STARTER 8). Missing or partial 18 rows,
closed by 17 build units (cm-b-ar closes two rows), plus cm-b-wire and
cm-b-know. Two rows (I13, I16) are folded into units of other rows.

## Evidence and likely tools, by id

- L01: `reel/desktop.mp4` and `reel/mobile.mp4` named in the home
  bundle; three.js bundled. L02, L03: custom engine on three.js;
  `UnrealBloom` 81, `dof` 36, `ssr` 34, `dither` 53, `lut` 185 hits.
- L04, L05: `compute` 77, `InstancedMesh` 13, `particle` 142.
  L06: `morph` 281, `skinned` 13, `skeleton` 10; Labs `skinned` 22.
- L09: `sdf` 8 in both bundles. L10: `fluid` 61, `curl` 47 in Labs
  (index names `cineshader`, `particle-love`).
- L11: `VideoTexture` 14 and 13. L12: `barba`, `swup`, `taxi` names 11;
  a persistent engine is likely, the router is unproven.
- L13: `preloader` 13. L15: `CatmullRom` 15. L17, L18: the Labs index
  links `/exp/hair-simulation` and `/exp/webxr-sneakers`; code not
  read, named only. L19: `physics` 7, weak.
- I01, I02: three r165, Draco 43, `KTX2` 124; assets `*.drc`, `*.ktx2`,
  `basis_transcoder.wasm`, `draco_decoder.wasm`.
- I03: `cubes_env.exr`, `PMREM` 17. I04: `*-datatexture.ktx2` font
  atlases, `msdf` 35. I05: `fog` 161, `godray` 19, `smoke_trail.drc`,
  `ceilingsmoke.drc`. I06: `stencil` 152, `portal` 8.
- I07: `igloo_exploded_color.ktx2`, `igloo_cage.drc`, `igloo_outline.drc`.
  I08: `shattered_ring*.drc`, `shard.ogg`.
- I09: GSAP and ScrollTrigger (59 and 12 hits). We use Motion, Lenis
  and native timelines on purpose (open licences, no GSAP; see
  `packages/site-runtime/README.md`), so the technique is covered.
- I10: 24 `.ogg` cues (project enter and leave, wind, manifesto, music).
- I11: `caustics.ktx2`, `bokeh.ktx2`. I12: `mountain.drc`, `ground.drc`.
  I13: `noises/blue-8-128-rgb.ktx2`. I14: `intro_particles.drc`.
  I15: `import("./App3D-*.js")` loads the scene late.
- A01: `data-video-progress-kf-*`, `currentTime` 83 in the main script.
  A02: `canvas` 28. A03: `data-anim-scroll-group` 148 in the script,
  16 groups in the HTML, `data-anim-keyframe`. Our scroll-timeline
  scrubs one look to another, so many-stop groups are partial.
- A04: classes `pin-center`, `pin-offset`. A05: `.webm` 4 and `.mov` 2
  in the script, a `video/mp4; codecs=` probe; alpha is inferred.
  A06: an `.m3u8` film URL in the HTML. A07: a `.usdz` URL on the page.
  A08: `ac-bandwidth`, `data-video-breakpoint-substitution-map`.
- A09, I17: Blender (`bpy`) is not installed in this container, so
  these were not re-rendered; earlier lab shots are the proof.

## Build unit specs

Rules for all units. Each creates new files in its own folder, so no
two units share a file. Blocks live in `packages/site-runtime/src/
web-b/<name>/`, with a test in `packages/site-runtime/tests/web-b-
<name>.test.ts` and a proof page script `packages/site-runtime/scripts/
proof-web-b-<name>.ts`. House shape: `mount*` returns `{ form, dispose
}`, forms `full`, `phone`, `still`; reduced motion shows a still;
right-to-left mirrors; a poster is the floor. Each files
`docs/verification/<unit>.txt` (4kg). A unit that loads a GLB uses
three's `GLTFLoader` with `MeshoptDecoder` itself; only cm-b-ktx2 edits
`turntable.ts` and `hero-scene.ts`. No unit edits `sr/index.ts`; cm-b-
wire does, last. No price, no rival name or asset in any output, UAE
cases only, British spelling, nothing called good (4tr). Hours are for
one worker.

### cm-b-ktx2 (about 3 h) closes I02
- Creates: `ap/ktx2.ts`, `ap/ktx2.test.ts`, `sr/web-b/ktx2/loader.ts`,
  `sr/web-b/ktx2/index.ts`, test, proof script.
- Changes: `ap/optimise.ts` (call ktx2 when `textures: "ktx2"`),
  `sr/scenes/turntable.ts` and `sr/hero-scene.ts` (use the loader).
- Tests: ETC1S or UASTC by map kind (colour, normal); a missing encoder
  is reported in the run report, not silent; the loader falls back when
  the browser lacks the formats; sizes recorded.
- Live proof: compress the `architectural-block` textures, load the GLB
  in Chromium, read the texture format from the renderer.
- Needs: an encoder in the runner image (`toktx` from KTX-Software,
  Apache-2.0, or a wasm Basis encoder; check the licence first).

### cm-b-msdf (about 3 h) closes I04
- Creates: `ap/msdf-atlas.ts`, `sr/web-b/msdf/{index,text,shader}.ts`,
  tests, proof script.
- Tests: Latin and Arabic strings; Arabic is shaped to joined glyph
  runs before the atlas lookup and a word is never split; both digit
  sets; a text change updates one buffer, not a texture.
- Live proof: one line in English and one in Arabic drawn in a scene,
  compared by pixel difference with a DOM render of the same text.
- Needs: an atlas generator (msdf-atlas-gen, MIT), a shaper
  (harfbuzzjs, MIT), a font the client may use.

### cm-b-clip (about 2.5 h) closes L06
- Creates: `sr/web-b/clip/{index,mixer,scrub}.ts`, tests, proof script,
  `scripts/make-clip-glb.ts` (a made test GLB with a clip).
- Tests: scroll progress maps to clip time exactly; morph weights; a
  trigger is scroll or click, never load; one mixer per model; a clip
  over 10 s is refused with a reason; still form pins frame zero.
- Live proof: scrub the made clip at five stops; the frames differ.
- Needs: nothing.

### cm-b-explode (about 2.5 h) closes I07
- Creates: `sr/web-b/explode/{index,parts,outline}.ts`, tests, proof.
- Tests: parts found by node name prefix; offsets along each part's own
  axis scaled by scroll; outline layer toggles; a model with no named
  parts is refused; labels mirror in right-to-left.
- Live proof: a made multi-part GLB opens and closes on scroll.
- Needs: nothing (the test GLB is made in code).

### cm-b-atmos (about 3 h) closes I05, part of I16
- Creates: `sr/web-b/atmos/{index,fog,rays,ribbons}.ts`, tests, proof.
- Tests: height fog and a radial light-shaft pass on a render target;
  smoke ribbons on a GPU strip; phone form drops the rays; frame time
  recorded per tier; reduced motion freezes the field.
- Live proof: one scene with fog, rays and ribbons at two tiers.
- Needs: nothing.

### cm-b-fluid (about 3 h) closes L10, part of I16
- Creates: `sr/web-b/fluid/{index,solver,glsl}.ts`, tests, proof.
- Tests: stable-fluids steps (advect, divergence, pressure, project)
  on half-float targets; falls back to the existing fluid gradient when
  the extension is missing; the grid is capped.
- Live proof: pointer drags dye across a section; two frames differ.
- Needs: nothing. Today only the CPU cursor solver exists
  (`packages/cursor-library/src/sim/fluid.ts`).

### cm-b-strands (about 3 h) closes L17
- Creates: `sr/web-b/strands/{index,verlet,render}.ts`, tests, proof.
- Tests: verlet chains keep their length within a tolerance; pointer
  and wind forces; a strand cap per tier; a still for reduced motion.
- Live proof: a strand field on a surface under pointer motion.
- Needs: nothing. Their code was not read; this is our own method.

### cm-b-post (about 3 h) closes L03, I13
- Creates: `sr/web-b/post/{index,lut,dither,reflect}.ts`, tests, proof.
- Tests: a 3D LUT from a `.cube` file; ordered and blue-noise dither
  removes banding on a ramp (measured); a planar reflection for one
  floor plane; passes compose with the existing bloom and depth of
  field without a second render of the scene.
- Live proof: one scene with each pass on and off, numbers filed.
- Needs: nothing. A mirror floor, not full screen-space reflection.

### cm-b-portal (about 2.5 h) closes I06
- Creates: `sr/web-b/portal/{index,mask,transition}.ts`, tests, proof.
- Tests: a stencil mask shows a second scene inside a frame; the frame
  grows to fill the view on scroll; two scenes share one renderer; the
  phone form uses a render-target card.
- Live proof: portal at three scroll stops; the frames differ.
- Needs: nothing.

### cm-b-shatter (about 3 h) closes I08
- Creates: `ap/fracture.ts`, `ap/fracture.test.ts`,
  `sr/web-b/shatter/{index,shader}.ts`, tests, proof.
- Tests: voronoi shards are watertight and keep total volume; shard
  count capped by tier; scroll sets the burst; reduced motion shows the
  whole object.
- Live proof: fracture a made object offline, play the burst.
- Needs: nothing.

### cm-b-screen (about 2 h) closes L11
- Creates: `sr/web-b/screen/{index,texture}.ts`, tests, proof.
- Tests: a `<video>` or a canvas becomes the texture of a named screen
  mesh; muted autoplay; paused off screen; poster when video fails;
  colour space matches the source (measured).
- Live proof: a phone model shows a muted loop; two frames differ.
- Needs: nothing.

### cm-b-loader (about 2 h) closes L13
- Creates: `sr/web-b/loader/{index,progress,shell}.ts`, tests, proof.
- Tests: progress is the real byte share of a manifest, never a timer;
  a hard cap on the wait (6 s), then the page opens; a skip control;
  English and Arabic; reduced motion shows a plain bar; LCP unharmed.
- Live proof: a throttled load; the progress values are filed.
- Needs: nothing.

### cm-b-audio (about 3 h) closes I10
- Creates: `sr/web-b/audio/{index,bank,cues}.ts`, tests, proof.
- Tests: silent until the visible toggle (consent); cues bound to
  scroll chapters, hover and click; an ambient bed loops and ducks
  under a cue; a decode failure leaves the page silent; files are
  listed in a manifest.
- Live proof: three synthesised cues play on events in Chromium and
  the audio graph is read back. No paid sound call.
- Needs: nothing for the proof; real cues come from the sound tool.

### cm-b-keys (about 2.5 h) closes A03
- Creates: `sr/web-b/keys/{index,spec,group}.ts`, tests, proof.
- Tests: a group has many tracks of three or more stops each; native
  `animation-timeline` where present, Motion otherwise; anchors shared
  across elements; reduced motion shows the last stop.
- Live proof: one section with five elements on one timeline.
- Needs: nothing.

### cm-b-alpha (about 3 h) closes A05
- Creates: `packages/edit/src/web-alpha.ts`, its test,
  `sr/web-b/alpha/{index,pick}.ts`, tests, proof.
- Tests: from a matte output make a VP9 alpha `.webm`, and an HEVC
  alpha `.mov` only if the encoder can; the picker chooses by
  `canPlayType`; the last rung is the image sequence with alpha that
  `sr/scroll/sequence.ts` already plays; edges checked against the
  matte.
- Live proof: a cut-out product loop over a coloured page in Chromium,
  pixel alpha read back.
- Needs: ffmpeg with libvpx. An HEVC alpha encoder is not assumed and
  Safari playback is not testable here; the report says so.

### cm-b-hls (about 2.5 h) closes A06
- Creates: `packages/edit/src/hls-pack.ts`, its test,
  `sr/web-b/hls/{index,player}.ts`, tests, proof.
- Tests: a three-rung ladder with matching GOPs; native HLS where the
  browser has it, `hls.js` (Apache-2.0) otherwise; a phone starts on
  the low rung; poster floor.
- Live proof: package a short film, play it in Chromium, log the rung
  changes under throttling.
- Needs: nothing.

### cm-b-ar (about 2 h) closes A07, L18
- Creates: `sr/web-b/ar/{index,button}.ts`, tests, proof.
- Tests: a `<model-viewer>` (Apache-2.0) with a poster; the AR button
  only where a mode exists; Quick Look on iOS; English and Arabic
  labels; no AR claim where unsupported.
- Live proof: the element upgrades and shows poster and button states
  in Chromium. Device AR is not testable here; the report says so.
- Needs: nothing.

### cm-b-wire (about 1 h) closes no row on its own
- Changes: `sr/index.ts` (exports of every web-b block) and one line
  in `packages/site-runtime/README.md`.
- Tests: the index exports every block; typecheck.
- Needs: all the units above merged.

### cm-b-know (about 2 h) feeds the web-developer pack
- Creates: `docs/knowledge-drafts/cm-b-know.md`.
- Method (4uv): `node tools/pool.mjs search` first, then `ingest ...
  --dry-run`, and live ingest only when the dry run adds no finding.
  One recipe a block, written after the blocks merge so recipes match
  real code. Never touches `skills/` by hand.
- Needs: the blocks merged. Lands in the single knowledge lane.
