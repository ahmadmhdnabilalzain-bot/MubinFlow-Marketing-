# Parity audit: web-a (shader and WebGL sites), service website

Slice: `docs/plan/cap-map/web-a.md`. Brief: `docs/briefs/w-parity-audit.md`
(LEDGER 4vy). Audited 21 December 2026 on branch
`claude/gap-parity-web-a`. Capability only; nothing here judges a
picture (4tr). No paid run, no real order (4wg).

## Method

For each technique I read the package, the catalogue block
(`org/web-blocks.json`), its adapter or bake maker, the verification
file and the test, then asked: can an order place it? A block with no
adapter is refused in words, so the registry
(`tools/lib/web-runtime/registry.mjs`, `web-bake-blocks.mjs`) was
read for every block. All 82 catalogue blocks have one. The gaps are
below the block: options the block does not offer, and packages with
no block. The map's HAVE rows were checked for reach too, which found
T02, T06, T08, T09, T16 and T17b unreached.

Paths: P/ = packages/, V/ = docs/verification/, L/ = tools/lib/,
T/ = tools/. Order proof for blocks: V/w-cap-web-orders.txt,
V/w-cap-web-bake.txt, V/w-reach-adapters-{markup,stage,media}.txt
(real orders, headless Chromium, 0 console errors at 390 and 1440 px).

## Counts

Rows 52 (a split technique has a letter).
BARRED 4, BUILT 36, BUILT-UNREACHED 8, DEFERRED 2, MISSING 2.
At the start of the audit T07b stood MISSING and T31b stood
BUILT-UNREACHED (3 MISSING, 30 BUILT, 13 BUILT-UNREACHED). U2, U3 and
U11 were built the same day, so they count BUILT now, and U12 (T33b,
T34b) and U1 (T02) the same.
Units: 12 specified, 5 built here (U1, U2, U3, U11, U12), 7 left,
covering 10 rows.

## Verdicts

| id | technique | verdict | evidence | unit |
| --- | --- | --- | --- | --- |
| T01 | WebGL2 shader families, 251 looks | BUILT | E-T01 | - |
| T02 | Pointer-reactive shader on a page | BUILT | E-T02 | U1 |
| T03 | Fallback ladder (still, static, pause) | BUILT | E-T03 | - |
| T04 | Live tuner and code export | BUILT | E-T04 | - |
| T05 | Shader scene to MP4, WebM, 120 fps | BUILT | E-T05 | - |
| T05b | 4K export | DEFERRED | E-T05b | - |
| T06 | Image texture filters on site pictures | BUILT | E-T06 | U2 |
| T07a | Slit scan, VHS, trace on a clip | BUILT | E-T07a | - |
| T07b | Motion blur and CRT on a clip | BUILT | E-T07b | U3 |
| T08 | Tuned cursors (41) | BUILT-UNREACHED | E-T08 | U4 |
| T09 | Mockup stills: print, pack, apparel | BUILT-UNREACHED | E-T09 | U5 |
| T10 | Mockup motion clips | BUILT | E-T10 | - |
| T11 | Recording on a 3D device screen | BUILT | E-T11 | - |
| T12 | Real-time 3D environments (9) | BUILT | E-T12 | - |
| T13 | SVG or logo to extruded 3D | BUILT-UNREACHED | E-T13 | U6 |
| T14 | Micro UI controls (11) | BUILT | E-T14 | - |
| T15a | Loaders, glow card, chart bars | BUILT | E-T15a | - |
| T15b | Orb, thinking, assistant pill, dots | BARRED | E-T15b | - |
| T16 | 3D components: tunnel, sphere, helix | BUILT-UNREACHED | E-T16 | U7 |
| T17a | Scroll stories, path scrub, key stops | BUILT | E-T17a | - |
| T17b | Pin, hscroll, marquee, clip reveal | BUILT-UNREACHED | E-T17b | U8 |
| T18 | Library access for agents | BUILT | E-T18 | - |
| T19 | Figma files, plugin, tokens | BARRED | E-T19 | - |
| T20 | Game assets, CC0 models, sounds | BARRED | E-T20 | - |
| T21a | Layer stack: image, text, solid, blend | BUILT | E-T21a | - |
| T21b | Video layer in a stack by order | BUILT-UNREACHED | E-T21b | U9 |
| T21c | Effects over a 3D scene layer | MISSING | E-T21c | U9 |
| T22 | Blur, glow, lens family (9) | BUILT | E-T22 | - |
| T23 | Distortion and feedback | BUILT | E-T23 | - |
| T24 | Stylise extras (5) | BUILT | E-T24 | - |
| T25 | Colour and grain | BUILT | E-T25 | - |
| T26 | Lights: point, window, 2D flat | BUILT-UNREACHED | E-T26 | U10 |
| T26b | Tri (cone) light | MISSING | E-T26b | U10 |
| T27 | Per-glyph text presets (20), Arabic | BUILT | E-T27 | - |
| T28 | Depth map and relight on a photo | BUILT-UNREACHED | E-T28 | U10 |
| T29 | 3D SDF solids (7 x 5 materials) | BUILT | E-T29 | - |
| T30 | Cloth simulation layer | BUILT | E-T30 | - |
| T31a | Particles form a word, scatter | BUILT | E-T31a | - |
| T31b | Particles form any SVG path | BUILT | E-T31b | U11 |
| T32 | Further generative shaders (5) | BUILT | E-T32 | - |
| T33a | Variables: number, switch, page input | BUILT | E-T33a | - |
| T33b | Colour, variants, clock, audio | BUILT | E-T33b | U12 |
| T34a | Appear, in view, scrolling, hover | BUILT | E-T34a | - |
| T34b | Mouse, stages, breakpoints, scrub | BUILT | E-T34b | U12 |
| T35 | Multi-shot sequence, eased tracks | BUILT | E-T35 | - |
| T36 | Custom GLSL from a brief, checked | BUILT | E-T36 | - |
| T37 | Agent edits a scene by chat | BUILT | E-T37 | - |
| T38 | Own 3D model and font upload | BUILT | E-T38 | - |
| T39 | Embed targets, runtime size gate | BUILT | E-T39 | - |
| T40 | Template library | BUILT | E-T40 | - |
| T41 | Live republish without redeploy | DEFERRED | E-T41 | - |
| T42 | Design app with canvas and agents | BARRED | E-T42 | - |

## Evidence

- **E-T01** P/shader-library; 12 shader-* blocks; V/w-reach-web-assemble.
- **E-T02** was unreached; built here: `pointer` choice on shader blocks;
  V/parity-shader-pointer; tools/web-shader-pointer.test.mjs.
- **E-T03** every block has reducedMotion+fallback; V/w-cap-web-orders.
- **E-T04** looks/editor.ts, export.ts; P/library-mcp; row cap02.
- **E-T05** P/scene-sequence; scene-sequence block; V/cap-scene-sequence.
- **E-T05b** 4wf: L/web-exports.mjs CLIENT_MAX_WIDTH 1920.
- **E-T06** was unreached (5 of 84 presets); built here: image-look block;
  V/parity-image-look; tools/web-image-look.test.mjs.
- **E-T07a** P/video-fx; video-fx-clip block; V/w-cap-web-bake.
- **E-T07b** was MISSING; built here: motion-blur and crt presets; V/parity-
  video-fx-extra; tools/web-bake-video-fx.test.mjs.
- **E-T08** P/cursor-library; no catalogue block places one.
- **E-T09** P/mockup-studio; blocks place screens only.
- **E-T10** mockup-studio/src/video.ts; V/rv-mockup-video; video.test.ts.
- **E-T11** P/mockup-screen; mockup-screen-clip; V/w-cap-web-bake.
- **E-T12** P/env-scenes; env-scene block; V/w-reach-adapters-stage.
- **E-T13** T/svg-to-3d.mjs, P/vectorise; no block takes a client mark.
- **E-T14** P/ui-micro; 11 ui-micro-* blocks; V/w-reach-adapters-markup.
- **E-T15a** P/ui-motion; loader-bar, loader-ring, glow-card, chart-bars.
- **E-T15b** 4sh: docs/standards/ui-bans-2.md part C, lines 93 and 112.
- **E-T16** P/site-shaders fx-*; only effects-shoot calls them.
- **E-T17a** feature-story, keys-scroll, path-scrub, text-marks blocks.
- **E-T17b** P/site-runtime/src/scroll; no block names them.
- **E-T18** P/library-mcp (makers); client-facing sale BARRED 4tj.
- **E-T19** 4ti: no Figma connection; row capmap-t19 is an exception.
- **E-T20** 4tk (game assets); breadth rows cap47-49 stay open.
- **E-T21a** P/layer-stack; layer-stack block; V/w-cap-web-orders.
- **E-T21b** markup/fill-more.ts:60 refuses a video layer.
- **E-T21c** layer-stack sources: image, video, solid, text only.
- **E-T22** P/fx-blur-lens; blur-lens-effects (9); V/w-cap-web-orders.
- **E-T23** P/fx-distort; distort-effects (6), distort-feedback.
- **E-T24** P/effects-stylise; stylise-picture (5); V/w-cap-web-bake.
- **E-T25** image-effects tonal.ts; site-runtime film.ts; post-grade.
- **E-T26** order has one fixed point light (stage/relight.ts).
- **E-T26b** P/depth-relight/src/types.ts: Light is point or window.
- **E-T27** P/text-presets; text-preset (20); arabic.test.ts.
- **E-T28** order uses a stand-in depth, no depth bake.
- **E-T29** P/sdf-solids; sdf-solid block; V/w-cap-web-orders.
- **E-T30** P/cloth-layer; cloth-layer block; V/cap-cloth-layer.
- **E-T31a** P/particle-form; particle-form block; V/cap-particle-form.
- **E-T31b** was unreached; built here: path prop; V/parity-particle-path;
  tools/web-particle-path.test.mjs.
- **E-T32** P/shader-extra; shader-extra block; V/w-cap-web-orders.
- **E-T33a** scene-variables block; stage/drive.ts.
- **E-T33b** was unreached; built here: colour, variants, drives, clock,
  audio toggle; V/parity-scene-bind; tools/web-scene-bind.test.mjs.
- **E-T34a** scene-events block (4 kinds); V/w-reach-adapters-stage.
- **E-T34b** was unreached; built here: all eight kinds; V/parity-scene-bind;
  tools/web-scene-bind.test.mjs.
- **E-T35** P/scene-sequence; scene-sequence block; V/w-cap-web-bake.
- **E-T36** P/shader-author; shader-author-loop; web-bake-gen.test.mjs.
- **E-T37** services/scene-chat.ts; V/cap-scene-chat; e2e scene-chat.
- **E-T38** V/rv-model-upload, V/cm-b-msdf; L/web-media-files.mjs.
- **E-T39** P/embed-targets (8); embed-target block; gate.test.ts.
- **E-T40** P/page-templates (makers); sale of templates BARRED 4tj.
- **E-T41** 4wd: no edit-any-time app; row held (4rl rounds).
- **E-T42** 4wd and 4tj; not a website technique.
## Units

Each unit is about 2 to 3 hours. Rules for all: lines at most 80, British
spelling, UAE only (4fq), no rival name or look in the product, nothing
called good (4tr), a stand-in for any model step (4sm), a free local
proof in `docs/verification/<unit>.txt` (4kg), regenerate the catalogue
with `npm run gen:web-blocks` and ingest with `node tools/pool.mjs
ingest-generated`. Units in one chain share a file and run in order;
chains share nothing and can run at once.

| chain | units in order | shared file |
| --- | --- | --- |
| A | U3 (built) | none (packages/video-fx only) |
| B | U9 | none (layer-stack, markup stack) |
| C | U12 (built), U1 (built) | shader-library web-blocks.ts, stage/drive.ts |
| D | U2, U5, U6, U10, U11 (built) | L/web-bake-blocks.mjs, L/web-notes.mjs |
| E | U4, U7, U8 | L/web-runtime/registry.mjs; after D merges |

### U1 parity-shader-pointer (T02, 2.5 h) BUILT

- Built 21 December 2026; proof `docs/verification/parity-shader-pointer.txt`.

- Files: `packages/shader-library/src/web-blocks.ts` (a `pointer` choice:
  off, follow, hold), `tools/lib/web-runtime/shader.ts` (feed the
  pointer to the renderer; touch taps hold for 1.6 s), its test.
- Order path: any shader-* block with `pointer` set; the maker's block
  note says when it fits. Reduced motion keeps the still.
- Test: fails without it; a pointer move changes a uniform, reduced
  motion sends none, a prop outside the choice is refused in words.
- Free proof: Chromium, software GL: two frames with the pointer left
  and right differ in pixels; filed.

### U2 parity-image-look (T06, 2.5 h) BUILT

- Built 21 December 2026; proof `docs/verification/parity-image-look.txt`.
- Files: new `packages/image-effects/src/web-blocks.ts` (block
  `image-look`, kind bake, `look` is one of the 84 preset slugs, a
  strength, the picture is a file of the order), the maker in
  `tools/lib/web-bake-blocks.mjs`, a note in `tools/lib/web-notes.mjs`.
- Order path: the concept names a picture and a look; the build bakes a
  PNG and an `<img>` with the original as the no-script fallback.
- Test: a look outside the 84 is refused; two looks give different
  pixels; no alt is refused (image-alt gate).
- Free proof: five looks on one shop photo through the real build step;
  sizes and pixel difference counts filed.

### U3 parity-video-fx-extra (T07b, 2 h) BUILT

- Built 21 December 2026; proof `docs/verification/parity-video-fx-extra.txt`.
- Files: `packages/video-fx/src/presets.ts` (adds `motion-blur`: shutter
  blend of the last N frames, and `crt`: scanlines, curvature, bloom),
  `temporal.ts`, `src/web-blocks.ts` (two more enum values), tests.
- Order path: `video-fx-clip` block, `preset` = motion-blur or crt.
- Test: a blur of a moving square is wider than the square; a still
  clip is unchanged; crt differs from its source; bad preset refused.
- Free proof: a 2 s clip made with ffmpeg from a local picture, both
  presets run, probed (H.264, yuv420p, frame count), pixel difference.

### U4 parity-cursor-block (T08, 2.5 h)

- Files: `packages/cursor-library/src/web-blocks.ts` (block
  `cursor-piece`: one of the 41 by id, tune values), adapter
  `tools/lib/web-runtime/fx/cursor-piece.ts`, registry entry, note.
- Order path: `cursor-piece` with a cursor id; off on touch screens and
  under reduced motion (the native cursor stays).
- Test: an unknown id refused; touch and reduced motion mount nothing;
  the page keeps its native cursor without script.
- Free proof: Chromium, 3 cursors, 20 frames of pointer travel each,
  frames differ, 0 console errors at 390 and 1440 px.

### U5 parity-mockup-still (T09, 3 h)

- Files: `packages/mockup-studio/src/web-blocks.ts` (block
  `mockup-still`: a recipe id, a picture of the order as the design, a
  pose), maker in `tools/lib/web-bake-blocks.mjs`, a note.
- Order path: bake to PNG plus `<img>`; the design file must be the
  order's own.
- Test: a recipe not in the 46 is refused; a design with no file is
  refused; two poses differ.
- Free proof: three recipes (a box, a bag, a phone) from one shop
  picture, rendered in headless Chromium, filed with sizes.

### U6 parity-mark-3d (T13, 3 h)

- Files: `packages/vectorise/src/web-blocks.ts` (block `mark-3d`: an SVG
  of the order, depth, bevel), maker in `tools/lib/web-bake-blocks.mjs`
  (calls the extrude code of `tools/svg-to-3d.mjs`), a note; the baked
  GLB is placed by the existing turntable scene.
- Order path: bake the GLB, then mount it as the order's model.
- Test: an SVG with holes keeps them; a bad SVG is refused in words
  (the two refusals of rv-svg3d); the GLB is under the phone budget.
- Free proof: one stand-in UAE shop mark extruded, probed with the
  asset pipe, turntable frame captured in Chromium.

### U7 parity-fx-block (T16, 3 h)

- Files: `packages/site-shaders/src/web-blocks.ts` (block `fx-piece`: a
  name from fx-tunnel, fx-sphere, fx-orb, fx-helix, fx-tilt, fx-glass,
  fx-star, fx-sculpt, fx-beams, fx-blob; the fx-orb needs the bans check
  of 4sh), adapter `tools/lib/web-runtime/fx/fx-piece.ts`, registry,
  note, test.
- Order path: `fx-piece` with a name; the fallback of fallback.ts for
  no WebGL and reduced motion.
- Test: names under a UI ban are refused with the rule; the page
  budget (budget.ts) holds; reduced motion shows the still.
- Free proof: each allowed name in Chromium at 390 and 1440 px, 0
  console errors, frame differs from the still.

### U8 parity-scroll-block (T17b, 3 h)

- Files: `packages/site-runtime/src/web-blocks.ts` (blocks
  `scroll-pin`, `scroll-hscroll`, `clip-reveal`, `marquee`, each over
  the mount's own children), adapters over `src/scroll/*.ts`, registry,
  notes, tests.
- Order path: the four blocks; a marquee under reduced motion stops;
  a pin section never traps a keyboard user.
- Test: no children refused; reduced motion removes motion; the page
  height is the same with the script off.
- Free proof: Chromium scroll runs at 390 and 1440 px, the pinned
  element holds its place, 0 console errors.

### U9 parity-stack-layers (T21b, T21c, 3 h)

- Files: `packages/layer-stack/src/sources.ts` and `types.ts` (source
  kind `canvas`, so a three.js or SDF canvas is a layer), the markup
  adapter `tools/lib/web-runtime/markup/stack.ts` and `fill-more.ts`
  (a video layer of an order file is placed instead of refused), tests.
- Order path: layer-stack block with `kind: video` (a file of the
  order) or `kind: scene` (an env-scene or sdf-solid in the same mount).
- Test: a video layer refreshes per frame; a canvas layer takes an
  effect; the old refusal test is replaced by a refusal of files not on
  the order's list.
- Free proof: Chromium, a blur over an sdf-solid canvas and a bloom over
  a 2 s local clip, frames differ from the sources.

### U10 parity-relight-order (T26, T26b, T28, 3 h)

- Files: `packages/depth-relight/src/types.ts`, `shade.ts`, `light.ts`
  (a `tri` light: a cone with an angle and a soft edge),
  `src/web-blocks.ts` (props `light`: point, window or tri; `angle`;
  `colour`), `tools/lib/web-runtime/stage/relight.ts`, a depth bake in
  `tools/lib/web-bake-blocks.mjs` (a depth file beside the picture, from
  the model port; the stand-in is the fallback), tests.
- Order path: depth-relight with `light` set; the build bakes the depth
  map; one real fal call at most (under USD 1), stand-in otherwise.
- Test: tri light lights inside its cone and not outside; window light
  puts bars on the picture; the baked depth is used when present.
- Free proof: one photo lit three ways in Chromium, the stand-in depth,
  frames differ; the real call waits for the lead's pass.

### U11 parity-particle-path (T31b, 2 h) BUILT

- Built 21 December 2026; proof `docs/verification/parity-particle-path.txt`.
- Files: `packages/particle-form/src/web-blocks.ts` (prop `svg`: a file
  of the order, a path or a whole mark), `tools/lib/web-bake.mjs`
  (shape with `formFromPath` when `svg` is set), its test.
- Order path: particle-form with `svg` instead of `word`.
- Test: a path forms points inside its box; both `word` and `svg` set is
  refused; an unusable SVG is refused in words.
- Free proof: a stand-in shop mark formed and scattered in Chromium,
  frames differ; reduced motion shows the formed mark.

### U12 parity-scene-bind (T33b, T34b, 3 h) BUILT

- Built 21 December 2026; proof `docs/verification/parity-scene-bind.txt`.
- Files: `packages/shader-library/src/web-blocks.ts` (scene-variables:
  colour value, `variants`, a `drives` shader block id, a `source` of
  clock or audio), `packages/scene-events/src/web-blocks.ts` (kinds
  `mouseMove`, `stages`, `breakpoints`, `scrub`),
  `tools/lib/web-runtime/stage/drive.ts` and `checks.mjs`, tests.
- Order path: scene-variables and scene-events with the new options.
  Audio needs a visible toggle and asks the visitor's permission, so it
  stays off until the page offers one.
- Test: a colour variable sets a colour; a variant sets several
  variables; a clock moves a shader uniform; stages run in order.
- Free proof: Chromium, one look reacting to each event with captured
  frames, touch and reduced motion rules held.
