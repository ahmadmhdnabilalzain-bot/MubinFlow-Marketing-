# The daily production line: a new Blender film every day

Verified: 2026-12-14 (read in full; Blender 5.3 manual pages S809, S810

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

and the Poly Haven pages S814, S815 re-read; the overwrite and placeholder
behaviour and the sampling
defaults run on bpy 5.3.1 the same day; the line is a design, to be
timed on first use, not a measured result. Third-party code was read,
not run).

Read for: how creators who post a new Blender film daily work so fast,
and how the agents run the same line with FFmpeg: templates, node
groups, presets, libraries, cheap-looking-expensive settings, batch
rendering, budgets. Genres are in `b4-product-films.md`,
`b4-abstract-loops.md`, `b4-logo-and-type-3d.md` and
`b4-liquids-and-sims.md`; generated inputs in
`b4-generated-hybrid.md`; creator-style cutting in
`playbook-creator.md`.

## Choosing (brief to method)

No method here is a default. Read the brief, pick, then write why it
fits and why the near alternatives do not (4gx).

- **Luxury launch**: fits: One-off careful build, not the daily line. Does not
  fit: Templates: look repetitive.
- **Playful social post**: fits: Template and variant, EEVEE, one axis a day.
  Does not fit: One-off build: too slow.
- **Explainer**: fits: Template for the frame, new content per film. Does not
  fit: Loops: no explanation.
- **Food or drink**: fits: Pour or macro template with new subject. Does not
  fit: Abstract template: unrelated.
- **Tech**: fits: Product or grid template with palette change. Does not fit:
  Liquid template: off-topic.

## 1. Why the fast creators are fast

They do not build a scene a day. They keep a small set of formats, each
a finished template, and change one thing in it: the object, the
palette, the motion, the camera or the music [judgment].

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

The scene, lights, render settings and encode are solved once. The daily
work is a variant, a check and a post.

## 2. The kit (build once, reuse)

1. **Templates**: one `.blend` per format (turntable, ripple grid,
   liquid pour, logo sting, audio-reactive). Each exposes a few inputs
   (custom properties or a geometry-nodes modifier's inputs) and
   nothing else. Lights, camera and world are inside.
2. **Node groups**: shared geometry, shader and compositor groups kept
   in a library `.blend` and appended by the script with
   `bpy.data.libraries.load(path, link=False)`; `video-to-blender`
   keeps a tested node-group library with validation [S825];
   `Blender-NodeKit` groups are GPL (`repos-b4.md`) [S832].
3. **Presets**: render, colour and encode presets as JSON files, named
   by format and tier (draft, final).
4. **Libraries**: our own materials, skies and models; no
   free-library HDRI, texture or model.
5. **Variant file**: a JSON per film: format, object or text, palette
   (hex), camera preset, length, loop yes or no, music file, tier.
6. **Scripts**: `build_variant.py` (open template, apply variant),
   `render_job.py` (sequence, ranges), `finish.sh` (FFmpeg). The pack's
   headless rules are in `python-headless.md`.

## 3. A day, in order (target: under 90 agent minutes, 20 of compute)

1. **Brief** (5 min): format, subject, one change from yesterday,
   the hook for the first second. The brand and rights check first
   (`../compliance/SKILL.md`): no real brand, no real person.
2. **Variant** (5): write the JSON; pick HDRI and palette.
3. **Draft** (10): EEVEE draft at a third of the size, three frames
   (first, hardest, last), look at them; fix the single worst thing.
4. **Estimate** (3): time the hardest frame at final settings;
   cost = frames x seconds / 3,600 x price, plus 20%
   (`render-engines-and-cost.md`). Over budget, cut in the order that
   file gives.
5. **Final render** (compute): PNG sequence to a job folder, split
   into frame ranges if more than one machine (section 6).
6. **Check** (10): the gate for the format (seam, brand colour, no
   black frames, no fireflies).
7. **Finish** (10): FFmpeg encode, crop for each platform
   (`../platform-specs/SKILL.md`), music, captions
   (`tool-ffmpeg-assembly.md`).
8. **Post and log** (5): file name, variant, cost, time, the one thing
   to change tomorrow. Posting is the social manager's job.

## 4. Settings that look expensive and cost little

All ordered by effect per cost [judgment unless cited]:
- **Composition and one good light** beat samples. A large key, a soft
  rim, a dark or graded backdrop [S817].
- **HDRI for fill and reflections**: our own built sky or HDRI gives rich
  reflections with no extra lights.
- **Adaptive sampling and the denoiser**: noise threshold 0.05 for
  motion work, lower for macro stills; OpenImageDenoise is the
  quality choice [S810]; DLSS is a viewport tool only
  (`render-engines-and-cost.md`).
- **Clamp, not samples**: clamp indirect light and filter glossy to
  kill fireflies [S809].
- **Fewer bounces** for abstract and graphic scenes; raise only the
  transmission bounces for glass [S809].
- **Caustics off** unless the shot is about them [S809]; both are on
  by default on 5.3.1. Light tree is on by default and helps many
  lights, with the limits in `b4-product-films.md` section 4 [S810].
- **EEVEE for anything flat-lit or stylised**; Cycles for glass,
  liquid and gloss (`render-engines-and-cost.md`).
- **Persistent data** keeps scene data between frames in an animation:
  `render.use_persistent_data = True` (`render-output-settings.md`).
- **Depth haze, bloom, grain, vignette** in the compositor: they cost
  seconds and add the "film" look (`lens-and-finish-effects.md`;
  mist pass [S813]).
- **Render at delivery size**; never render large to scale down
  (`render-engines-and-cost.md`).
- **A time limit** on Cycles stops a runaway frame (Sampling, Time
  Limit [S810]); set it at three times the timed frame. It is off at 0 by
  default and
  counts render time only, not scene preparation [S810]. Defaults on
  5.3.1: adaptive sampling on, noise threshold 0.01, min samples 0,
  OpenImageDenoise [S40]; the manual's usual range is 0.1 to 0.001, so
  the 0.05 above is a looser draft value, not a default.

## 5. Variation without sameness

- Change one axis a day in rotation: subject, palette, motion, camera,
  light, ending. A feed of the same shot with new colours is read as
  one post [judgment].
- Keep a series identity: one palette family, one end mark, one
  rhythm. Identity is the repeat; variation is the daily point.
- Keep a log; never repeat the same pair of axes within 10 days.
- Series for UAE brands: local objects and places only in invented
  forms (a dallah-shaped vessel, mashrabiya patterns, a skyline of
  invented towers), no real tower or brand copied, as
  generated or supplied models; no object is built by code
  (`arabic-and-uae.md`).

## 6. Batch rendering and recovery

- Run one job per film. Ranges: `blender -b file.blend -s 1 -e 120 -a`
  renders frames 1 to 120; a second machine takes 121 to 240; the
  output names carry the frame number (`python-headless.md`, S2).
- Set output to a numbered PNG sequence with `use_overwrite = False`
  and `use_placeholder = True` so a re-run skips finished frames and
  two machines never fight over one (`render-output-settings.md`).
- A job ends with a check: frame count, no empty frames (file size
  above a floor), first and last frame viewed.
- Machine hygiene: record the device used (a silent CPU fallback costs
  ten times) and stop the machine when done
  (`render-engines-and-cost.md`).
- Cost cap: a daily film has a budget in the job note; the usual cap is
  AED 10 of compute [judgment, set by the managing-director agent for real
  jobs].

## 7. Quality gate (every film, every day)

1. The first frame carries the hook; no black or title-card start.
2. Seam proven for loops (`b4-abstract-loops.md` section 1).
3. Brand colour and logo exact, if any (`b4-logo-and-type-3d.md`).
4. No fireflies, banding or shimmer at 100% and in the phone crop.
5. Safe areas for the platform; text legible on a phone.
6. Sound licensed with a record (no generated music in client pieces yet)
   (`../elevenlabs/music-craft.md`); loudness set in the finish.
7. No claim of approval, licence or result; generated parts disclosed
   as the compliance pack requires.
8. Cost within the job's cap; machine stopped.

## 8. What to improve each week

Time each step, keep the slowest, and fix it in the template: a slow
step that recurs is a template fault, not a daily task. Retire a
format when its views fall for three posts in a row, using the
analyst's numbers, not a feeling (`../marketing-analyst/SKILL.md`).

## 9. Choosing: what fits, what does not (4gx)

The line is a design, not a default choice. For each film state why the
format and settings fit this brief and why the near alternatives do not.
- **Template and variant**: fits repeatable series. Not for a one-off
  film with a new idea; build it fresh.
- **EEVEE draft then Cycles final**: fits glass or gloss work. Not for
  flat stylised pieces, which stay in EEVEE.
- **Frame ranges over machines**: fits long sequences. Not for a short
  clip, where boot cost outweighs the saving.
- **One axis a day**: fits a series with identity. Not for a campaign
  that needs a coordinated set.
