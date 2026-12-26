# Cinetic: what we took, what we left

Unit W-CINETIC-ADOPT. Source read: the public MIT-licensed motion
design skill "Cinetic" (the studio skill, its references, its scripts
and the second skill with the Remotion kit). Nothing from it was
installed or run from its folder; no script of it was run.
Read in full: SKILL.md, effects.md, launch.md, directing.md, tempo.py
and review.py. Read at heading or docstring level only: the other
scripts, type-and-vfx.md, tools.md, the second skill's references.
Everything we kept is rewritten in our pack standard and our own code.

## The test

Take only what we cannot already do, or what it does better. Verdicts:
**ours** (we have it), **better** (it does it better than we do),
**missing** (we have nothing). Evidence for each is a file in this
repository.

## Mapping

Measures on a rendered file:

- Pops, dead stops, stepping in motion: **ours**.
  `packages/video-tools/src/motion-checks.ts`.
- Contact sheet of 36 frames and join strips: **ours**.
  `packages/video-tools/src/contact-sheet.ts`.
- Long still passages (the pace review, tempo.py): **missing**.
  Nothing measures where a film stops changing. Taken.
- Delivered-file review (review.py): **better** in five parts, **ours**
  in the rest. Ours: stream facts (`packages/media-studio`), frame
  counts, repeats and cuts (`tools/lib/motion-measure.mjs`), platform
  limits (`packages/delivery-profiles`). Better, taken:
  - colour tags in the container against the first coded picture;
  - a one-frame flash too small to move the frame mean;
  - flat-tone frame runs (a black first frame, a dead end);
  - irregular presentation times against a constant rate;
  - audio start against first picture, true-peak ceiling, silence.
- Quick colour check of a short proof (`--color-only`): **missing**.
  Taken inside the export review.
- Doubled-frame cadence windows: **ours** (stepping check). Left.
- Cue contacts against audio peaks: **ours** in part
  (`packages/edit/src/beat-check.ts`, `sync-check`). Left.
- Edit-map review and script rehearsal page (`--plan`): left. A
  hand-written edit map beside the order is a side door (the coded
  flow is the only door); our plans live in the order and lifecycle.

Making and timing:

- Eight compositing effects, their timings (effects.md): **missing**
  as numbers. Taken as `skills/motion-design/transition-timings.md`.
  Our own effect code (`fx-distort`, `fx-blur-lens`, `particle-form`,
  `video-tools` transitions) already covers motion; no tested need
  to port a NumPy and OpenCV compositing script (fx.py, 470 lines).
- Three clocks of tempo, first-two-seconds rule, busy and quiet
  planned together (launch.md, effects.md): **better**. Taken into
  `skills/video-editing/pace-review.md`.
- Launch, feature and explainer direction (SKILL.md, launch.md,
  directing.md): **ours** (`product-and-hook-frame`,
  `recipes-hook-product`, `ideas-then-builds`, `video-production`).
  The ship table is **ours** (`scoring-sheet.md`). Left.
- Offline stage with absolute-time latching (stage.py): **ours**
  (studio renderer and `scene-sequence` timeline). Left.
- Lettering and kinetic type tools (lettering.py, kinetic.py): **ours**
  (`textkit`, `text-presets`, the Arabic tools). They need Skia and
  HarfBuzz in Python. Left.
- Motion primitives (motion.py): **ours** (`ease.ts`, studio camera).
- Remotion kit and its UI library (the second skill): **ours** in
  intent (`ui-motion`, studio kit, scene kinds). Different stack. The
  reference files there were read at heading level only; nothing
  taken, no depth claim made.
- Beat grid and cue landmarks (rhythm.py): **ours**
  (`video-tools` `beatGrid`, `snapCuts`).
- Score search and the sound catalogue (sound.py, listen.py data):
  **left out on purpose**. Each recording carries its own licence.
  The matched-loudness comparison page needs those recordings. Our
  loudness rules are in `video-editing/loudness-standards.md`.

## What we took

Tools (our own Node code; method idea credited in `tools/NOTICE`):

- `tools/pace-review.mjs` with `tools/lib/pace-review.mjs`. Reads a
  film at ten samples a second, compares pictures 0.2 s apart, reports
  quiet runs, the two weakest windows and the strongest. `--max-quiet`
  makes it a gate. Never a score.
- `tools/export-review.mjs` with `tools/lib/export-probe.mjs`,
  `export-scan.mjs`, `export-review.mjs`. Web master check,
  colour tags in both places, flashes, flat runs, presentation times,
  loudness, true peak, audio offset, `--color-only`.
- Tests: `tools/pace-review.test.mjs` (16),
  `tools/export-review.test.mjs` (16). Clips are rendered with ffmpeg
  in each test run.

Knowledge (through the pool door, service and segment in the log):

- `skills/video-editing/pace-review.md`
- `skills/video-editing/export-review.md`
- `skills/motion-design/transition-timings.md`
- router lines in both `SKILL.md`, and source S17818 widened in both
  `sources.md`.

## What we left, and why

- The sound catalogue and listening data: licences per recording.
- The Python compositing, lettering and kinetic tools: we already do
  the work in TypeScript; a second stack adds cost, not capability.
- The Remotion kit: our studio is the renderer; two kits would split
  the library the agents read.
- Edit-map rehearsal: it would give a hand-written route past the
  order flow.
- Cue-to-peak contact tables: our beat and sync checks cover the need.

## Proof

`docs/verification/cinetic-adopt.txt`: both tools on rendered clips
(a calm six-second middle found and gated; a Rec.601 file with a
one-frame patch refused; a clean Rec.709 file passes). Free, local, no
model call. Test run: 32 tests pass.

## Risks and notes for the lead

- Both tools decode the whole file; a ten-minute film takes minutes.
  The pace tool streams, so memory stays small.
- Thresholds are `[judgment]`; they live as named constants. Tune them
  on real client films before any gate uses `--max-quiet`.
- The pace tool cannot tell a slow pan from stillness. The pack says
  so and asks for the frames.
- `skills/motion-design/sources.md` already named the source for an
  earlier unit; the rule "name no rival or author inside the product"
  may want that line reviewed. No new name was added to any pack text.
- A refused ingest deletes the file from its place and keeps it under
  `lab/private/pool-ingest/`. Worth a warning in the ingest docs.
