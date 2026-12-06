# Briefs in flight: the media units (S1 round 2, S2, T1 round 2)

ROLE: WORKER

These three units were running when the lead's session was handed
over (2026-12-06). Their instructions had been given by message, not
by file; this file is their record, so that a new lead can check the
branches or start the units again. Each is a worker's brief: read
`CLAUDE.md`, `docs/direction/2026-12-06-owner-direction-28.md` to
`-31.md`, `LEDGER.md` 4ab to 4af and
`docs/superpowers/specs/2026-12-06-studio-design.md` first. Open no
pull request. Lines at most 80 characters. British spelling. No
claim that any output meets a quality bar. Report to the lead.

## S1 round 2: the studio's picture faults (`claude/s3-s1`)

Round 1 (a6440f6) is merged: `packages/studio`, 216 tests, the
guide `packages/studio/ADDING-A-FAMILY.md`. Time limit 120 minutes.
Tests first where a fault can be measured; render again; look at
full-size frames; report what is seen, by frame.

1. Text over a photograph must be readable. The contrast invariant
   is measured on the rendered frame, behind each line's ink, at
   rest and during entry, for a bright, a dark and a busy picture
   (real photographs with texture, not gradients). The scrim is a
   designed form sized to the text block, never a flat band.
2. An end card is centred on the safe zone or laid on a deliberate
   grid; test the block's centre.
3. A changing numeral is never blurred by averaging values: blur
   applies to position, scale and opacity only.
4. A piece's first frame is its thumbnail: a first clip can start
   settled or mid-motion.
5. The test piece uses a real photograph or footage clip; the push
   or drift changes by easing, never jumps (measure it).
6. A list component (short facts, stagger, a rule or marker) and a
   stagger helper.
7. A minimum clearance between a lower third's lines and its plate.
8. The guide says: an invariant that passes while the frame fails
   the eye is a wrong invariant; every family worker looks at
   full-size frames of real pictures before reporting.

After this round: one worker per family of
`docs/research/s3-studio-effects.md` (core motion and sound first),
each on its own files, following the guide. GSAP is not used
(its licence excludes a paid product); anime.js (MIT) or the
studio's own easing is.

## S2: 3D and physics rendering, pilot (`claude/s3-s2`)

Time limit 240 minutes. Goal: an agent describes a 3D shot as data
and gets frames that look rendered, not drawn: real rigid-body or
particle simulation, physically based materials, lights and
shadows, depth of field, motion blur, clean edges. Two engines,
each proved by renders the worker made and looked at:

- **Blender, headless** (the `bpy` module from the Python package
  registry, or a portable build), driven only by Python scripts.
  Cycles on the CPU is acceptable; measure time per frame at
  several sample counts with denoising; compare Eevee if it runs
  headless.
- **Three.js with WebGL and GLSL** in the pre-installed headless
  Chromium: the GL backend found, cost per frame, physically based
  materials, shadows, environment light, post-processing (depth of
  field, bloom, motion blur by sub-frames), a deterministic physics
  engine (MIT, Apache-2.0, BSD or ISC only).

The test shot, in both engines, 1080 by 1920, 30 frames a second,
4 seconds: about 150 procedurally modelled coffee beans fall into
frame, collide, bounce, roll and settle on a matte surface; a soft
key light with a visible shadow; an environment for reflections;
shallow depth of field; motion blur on the fall; a slow camera
push. Then a second shot that shows something the first does not
(a liquid pour, or a pack turning under a light sweep). For each:
extract frames, look as a critic (weight, interpenetration, jitter,
shadow, blur, edges, anything that looks like a toy), fix, render
again.

Build in `packages/studio/three-d/` (touch nothing else in the
package): a shot description schema (objects, materials, surface,
lights, camera, simulation and render settings, seed); two
renderers behind one interface (description in; an image sequence
with alpha, or a video, out); a render command; tests (schema,
determinism, rendered-frame tests on small fast shots, measurable
invariants: nothing below the surface, everything at rest by the
last frame, a blurred falling object longer than a resting one);
`docs/research/s3-three-d.md` (what was installed, licences
including a one-paragraph reading of running Blender as a separate
program, timings, which engine for which shot, what the render
service needs) and `packages/studio/three-d/GUIDE.md`. Commit four
small JPEG frames per shot in `docs/research/s3-three-d-frames/`.

## T1 round 2: the toolbox (`claude/s3-t1`)

Round 1 (894930d) is NOT merged: it conflicts with the integration
branch in `skills/motion-design/SKILL.md` and
`code-or-generation.md`. Time limit 90 minutes. Merge the
integration branch first and resolve by hand (keep the integration
branch's opening text, keep the toolbox's router lines and tool
files, stay within 150 lines). Then:

1. The route rule is `LEDGER.md` 4ae: the route is the agent's
   choice; a piece made wholly by code can be finished work; what
   is judged is the result beside its references. Remove any
   sentence that says a subject must come from footage or
   photographs, or that a code-made piece is a sketch by nature.
2. In every tool file: what makes the output look expensive or
   cheap in that tool (easing and overlap, sub-frame motion blur,
   anti-aliasing, colour management, frame pacing), with the
   setting or code and what was seen in frames with it on and off.
3. GSAP is not usable in this paid product; the HyperFrames
   skeleton uses anime.js. Remotion is the owner's decision before
   use (a company licence). Say which FFmpeg build the service
   uses.
4. Add and prove: raw Canvas 2D and SVG animation captured frame
   by frame; WebGL with a GLSL shader (a background and a
   transition). Blender: one row pointing to the 3D guide.
5. "Claude Motion": find a first-party description; with none,
   write nothing about it in the pack and say so.
6. Arabic warnings per tool (letters cut without padding in some
   canvas frameworks; never one box per letter).
