# Parity audit: video-b (motion graphics and animated films)

Worker W-PARITY-AUDIT, branch claude/gap-parity-video, 21 Dec 2026.
Slice: docs/plan/cap-map/video-b.md and video-b-units.md, service
social-content. Rules: LEDGER 4vy, 4wh, 4wg (no real orders), 4tr.
Nothing was bought, called good or judged here.

## How the truth was found

The map listed 23 MISSING rows on 20 Dec. All 23 units were built since
(docs/verification/cm-vb-*.txt) and each has a closed rival row. A reel
carries `motion` (one studio component, plus optional steps) or `film`.
Reach is read from the catalogue the writer is given
(skills/studio-catalogue/reel-summary.md, generated from the studio
catalogue and carried by every social-content call) and from the step
keys in tools/lib/social-motion-steps.mjs: finish, then, lottie, rive,
alpha, loop, batch, dialogue. A technique is BUILT when its component
or step is in that list, is built, and has a test.

Tests run today, all green: vitest packages/studio tests/families,
tests/lottie, tests/rive, alpha, and three-d/tests (599 pass, 64
skipped for GPU or browser); `node --test` social-motion-steps and
social-film among the 44 tools tests (43 pass, 1 skipped). Reach is
from the code, not a run: no real order (4wg), no paid call.

## Legend

- ST = packages/studio/src, STT = packages/studio/tests
- FAM = ST/families, 3D = packages/studio/three-d
- RS = skills/studio-catalogue/reel-summary.md (the order's catalogue)
- SS = tools/lib/social-motion-steps.mjs, SA = social-motion-after.mjs
- Verdicts: BUILT, BU = BUILT-UNREACHED, MISSING, BARRED, DEFER

## Table

| id | technique | verdict | evidence | unit |
| - | - | - | - | - |
| t06 | Ranking bar race | BUILT | FAM/data-race; RS; race.test | - |
| t07 | Shape and path morph | BUILT | FAM/path-morph; RS; morph.test | - |
| t08 | Text on a curve or wave | BUILT | FAM/text-warp; RS; warp.test | - |
| t09 | Write-on, EN and AR | BUILT | FAM/write-on; RS; outline.test | - |
| t13 | Shader transitions | BUILT | FAM/joins-fx; `then`; joins-fx.test | - |
| t15 | Stylised looks | BUILT | FAM/stylise; `finish`; stylise.test | - |
| t17 | Liquid and ink motion | BUILT | made/liquid-flow; made.test | - |
| t18 | Particles over a scene | BUILT | FAM/particles; emitter.test | - |
| t20 | Supplied GLB, orbit | BU | 3D glb.ts; 3 bundled only | pu-file-door |
| t21 | Extruded 3D type | BUILT | made/scene-3d text; model-type.test | - |
| t22 | Camera flight, spline | BUILT | scene-3d flight; camera-path.test | - |
| t23 | Route draw, globe arcs | BUILT | FAM/geo; RS; geo.test | - |
| t24 | One template, many rows | BUILT | SA batch (5 rows); STT/batch | - |
| t25 | Rigged 2D character | BUILT | FAM/puppet; made/puppet-figure | - |
| t26 | 2D physics | BUILT | FAM/physics2d; bake.test | - |
| t27 | Animated flow diagram | BUILT | FAM/diagram; diagram.test | - |
| t28 | Graphics pinned to footage | BUILT | made/pinned-label; pin.test | - |
| t29 | Alpha WebM deliverable | BUILT | SA alphaOut webm-vp9; alpha tests | - |
| t29b | ProRes 4444 alpha | BUILT | alpha 'prores'; test | pu-alpha-prores |
| t30 | Loop checked, not hoped | BUILT | SA loopOf; loop-check.test | - |
| t31 | Play a given Lottie | BU | ST/lottie; make only | pu-file-door |
| t32 | Author a light Lottie | BUILT | lottie-kit; SS lottie make | - |
| t33 | Play a Rive file | BU | ST/rive; order: one sample | pu-file-door |
| t36 | Speaking character, synced | BUILT | film ask; dialogue; GV | - |

Counts: 24 rows (t29 split in two). BUILT 21 (t29b built in this audit),
BU 3, MISSING 0, BARRED 0, DEFERRED 0. The old map said MISSING 23;
none is MISSING today.

## Evidence detail

BUILT rows: every component is in RS, so the writer can name it, and
every one has a unit test and a studio-rendered test (see the legend
folders). Order-level reach tests: tools/social-film.test.mjs (routes,
refusal, render) and tools/social-motion-steps.test.mjs (finish, then,
lottie, rive, alpha, loop, batch, dialogue). Free proofs:
docs/verification/cm-vb-*.txt and cap-soc-3d.txt (a 3D piece through a
real order seam, stand-in plate).

BU rows, in words:

- t20 The 3D engine reads a given GLB (3D glb.ts, model-glb.ts) and
  plays its clips. The order reaches only the three models the studio
  ships (bottle, sculpture, block: 3D order-shot.ts MODEL_FILES). The
  earlier row was closed on "the order makes what it plays"; that is
  the technique for the writer, not for a client with their own file.
- t31 SS LOTTIES is loader, tick, word: a Lottie authored by the order.
  ST/lottie/render-lottie.ts plays any Lottie, but no step names one.
- t33 SS RIVE_FILES holds one sample (birb) from a lab folder. The
  runtime ST/rive plays any state-machine file; no order can give one.
- t29b (built in this audit) SA alphaOut wrote WebM VP9 only, while
  ST/alpha-encode.ts had prores-4444; the order now has the switch.
- Cause shared by t20, t31, t33: the social order carries no client
  file (SocialPiece holds picture names only). Orders can only use what
  the order makes or the studio ships.

## What was not checked

The 20 BUILT rows were not re-rendered by this worker; the tests above
ran, and the proof files were read for their figures, not their looks.
No technique was compared with a rival's output (4sm hold).

## Build units

Group A (serial, one worker; shared files tools/lib/social-motion-
steps.mjs and social-motion-after.mjs):

- pu-alpha-prores (1.5 h) t29b. Changes SA alphaOut (kind from the
  step), SS (`alpha: true | "prores"`, refusal text, STEPS_TEXT), and
  creates tools/alpha-prores.test.mjs. Order path: a reel with
  `motion.alpha: "prores"`. Test: a .mov with alpha pixel format;
  `true` is unchanged; another value is refused in words. Proof:
  docs/verification/pu-alpha-prores.txt. BUILT in this audit: row
  video-b.remotion.parity-t29b-prores-alpha is closed-with-proof.
- pu-file-door (3 h) t20, t31, t33. Lead decision first: does the
  social service take a client's own GLB, Lottie or Rive file? If yes:
  creates tools/lib/social-motion-files.mjs (a file the client attached
  to the order: kind by its first bytes, size cap, GLB triangle budget,
  Lottie weight through lottie-kit validate, a clear refusal else) and
  its test; changes SS (`lottie.file`, `rive.file` by id) and
  3D order-shot.ts (`subject: "file"`). Needs the order's attachment
  door (none exists for social-content), the rights line of org/asset-
  rights.json clientSupplied, and no model call. Free proof: a lottie-
  kit file given as the "client file" rendered to frames.
  Value is low for UAE social clients; the lead may ask the owner.
