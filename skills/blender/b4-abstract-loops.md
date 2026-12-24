# Abstract and satisfying loops, geometry-nodes motion design

Verified: 2026-12-13 (Blender 5.3 manual and repositories read the
same day; loop checks are specified, not run, as no Blender is
installed here).

Read for: the short, silent, endlessly repeating pieces that creators
post daily: kinetic grids, ripples, morphing forms, audio-reactive
scenes. Node-building from a script is in `three-d-geometry-nodes.md`;
type and logos in `b4-logo-and-type-3d.md`; the daily line in
`b4-daily-production-line.md`.

For a client piece these loops move lettering only, or a generated or
supplied picture or model (`LEDGER.md` 5bd). Grids, blobs, solids and
liquids built here by code are study and test scenes, never delivered.

Each method: rule, starting point, depart, trap.

## Choosing (brief to method)

No method here is a default. Read the brief, pick, then write why it
fits and why the near alternatives do not (4gx).

- **Luxury launch**: fits: Slow looping noise or a swing, dark palette. Does
  not fit: Fast kinetic grid: busy.
- **Playful social post**: fits: Kinetic grid, audio-reactive, bold colour.
  Does not fit: Slow noise drift: dull.
- **Explainer**: fits: Simple periodic motion that shows a cycle. Does not
  fit: Audio-reactive: distracts.
- **Food or drink**: fits: Soft-body squish or a looping pour. Does not fit:
  Hard geometric grid: cold.
- **Tech**: fits: Kinetic grid, metaballs, glow. Does not fit: Organic noise
  alone: off-brand.

## 1. What makes a loop seamless

- **Rule**: every moving thing is a periodic function of the frame
  with a period that divides the loop length. Frame N+1 would equal
  frame 1, so the loop is N frames and N+1 is never rendered
  [judgment]. A piece that is not periodic gets a seam.
- **Starting point**: sines with an integer number of cycles, linear turns
  that end at a whole turn (360 degrees, or a multiple), and sawtooth
  phases from `frame / N`.
- **Gate**: render frame N+1 as a check only and compare it with
  frame 1: `ffmpeg -i f_0001.png -i f_0241.png -lavfi ssim -f null -`
  must report All 1.000 (a pixel-identical seam). The repository
  `linework-3d` gates its seam the same way and checks that frame 241
  equals frame 1 [S823]. Denoiser seeds can differ by a hair; with
  a fixed seed, a score above 0.999 is a pass [judgment].
- **Trap**: Bezier keys ease at the ends and stall the loop; the
  default interpolation is the usual cause. Set linear, or use the
  Cycles F-curve modifier (type `CYCLES`, listed among the F-curve
  modifier types on bpy 5.3.1, run 2026-12-14 [S19006]).

## 2. Noise that loops

- **Rule**: do not animate noise by a moving offset that never comes
  back. Walk a circle through noise space: sample a 4D noise at
  `position + r * (cos a, sin a)` in two of its axes, with `a = 2 pi
  * frame / N`. The path closes, so the noise repeats [judgment].
- The same idea for F-curves: the add-on `LoopNoise` makes the
  F-curve Noise modifier repeat over a range with no jump in
  position or speed, and keeps keyframes untouched [S822]; it is
  GPL-3.0, so run it as a tool (`repos-b4.md`).
- **Starting point**: radius 0.5 to 1.5 noise units. A small radius gives a
  slow, gentle drift; a large one boils.
- **Trap**: scale the noise by a cheap number such as 2.0 on the
  position, not on the circle, or the loop covers several periods.

## 3. Ping-pong, swing and bounce

- A swing (there and back) is a sine of half a period; use it when
  the form cannot spin (a flat mark disappears edge-on when it spins
  [S823]). Use a spin only for ambient pieces [S823].
- **Rule**: a brand mark swings (about 45 degrees each way is the
  repository's default [S823]); a coin, gem or ball spins.

## 4. Kinetic grids and wave fields (geometry nodes)

- **Recipe**: a grid of points, instance one object on each point,
  find each point's distance from the centre, add it as a delay to a
  looping phase, ease the phase, drive rotation or height. The result
  is a ripple or a wave front moving out [judgment].
- Node ids: `GeometryNodeMeshGrid`, `GeometryNodeInstanceOnPoints`,
  `GeometryNodeInputPosition`, `GeometryNodeInputSceneTime` for the
  frame, `ShaderNodeMath` for sine and smoothstep, `GeometryNodeSetPosition`,
  `GeometryNodeRealizeInstances` only at the end (ids read in
  `three-d-geometry-nodes.md`).
- **Starting point**: 40 by 40 instances of a rounded box, a ripple speed of
  two cells a second, period 120 frames; phase delay = distance * 0.1.
- **Depart**: for a spiral, delay by the angle instead of distance;
  for a checker, delay by parity of index.
- **Trap**: realising instances early makes memory and time explode;
  keep them as instances to the render. Re-check the period after
  changing the delay; a delay that adds a non-integer count of
  periods at the grid edge breaks the seam.

## 5. Satisfying physics loops

- A soft body squeezed and released, or cloth dropped on a shape,
  is baked once and the first frames reset; a physics loop is rarely
  periodic. **Rule**: make it periodic by design: keyed driver
  motion (a goal) plus a soft body only to jiggle [S808], or a
  looped crossfade at the seam (section 8).
- Settings and traps are in `b4-liquids-and-sims.md`.

## 6. Metaballs, morphing blobs and procedural forms

- Metaball families (lava lamp), a subdivided sphere displaced by a
  looping noise, or a metal ring displaced by a sine: all cheap and
  satisfying. **Starting point**: a displaced icosphere with a glossy metal
  material lit by light panels, EEVEE, 240 frames.
- **Trap**: a high-frequency displacement turns to shimmer in the
  encode. Keep the detail size above 6 px at output size.

## 7. Audio-reactive scenes

- **Rule**: compute the features outside Blender and key them in, one
  value per frame. `audiomorph` reads a song with librosa and
  keyframes geometry displacement, ring scales, atmosphere, camera
  and post effects from the features [S826] (MIT).
- **Starting point**: three bands (low, mid, high) and an onset flag, each
  smoothed over 3 frames and normalised 0 to 1; key them to node
  inputs through an object's custom properties and drivers.
- **Beat grid**: frames per beat = fps * 60 / BPM. At 120 BPM and
  30 fps that is 15; a loop of 8 beats is 120 frames, 16 beats 240
  [derived]. A loop on the beat can be put under music that loops.
- **Why not Blender's own sound baking**: the bake-sound operator is a
  graph-editor operator and needs a window context; a headless job
  keys arrays computed beforehand [judgment].
- The sound (a licensed track; no generated music in a client piece) comes from
  `../elevenlabs/music-craft.md`; mix and loudness in FFmpeg.
- **Trap**: sound drift: the video frame rate and audio sample rate
  must be set once; do not retime afterwards.

## 8. When a clip cannot be periodic

- Crossfade the seam: take N + k frames, fade the last k frames over
  the first k, drop the first k. FFmpeg's `xfade=transition=fade:
  duration=1:offset=<len-1>` joins a clip to a copy of itself
  [judgment]. 1 s is the default overlap; shorter shows as a jump.
- Declared as a fallback only. A crossfaded loop of moving geometry
  doubles it for a second; hide it with a flash, a camera move or a
  motion-blurred frame.

## 9. Look: expensive-looking, cheap to render

- Order of impact [judgment]: composition and a limited palette;
  one hero light with a soft rim; depth haze from the mist pass
  [S813]; bloom from the glare node; subtle grain; vignette.
  Compositor and lens effects are in `lens-and-finish-effects.md`;
  colour in `colour-ocio-aces.md`.
- Dark background plus glossy objects: reflections from built
  light panels give richness with few lights; no downloaded HDRI.
- Cycles noise: threshold 0.05 plus the denoiser is enough for a
  motion piece; clamp indirect rather than raise samples [S809][S810].

## 10. Cost and finish

- EEVEE, 1080 square, 240 frames, 2 s a frame on an L40S: 0.13 h,
  USD 0.15; with 20% about AED 1 [S23][judgment].
- Cycles at 20 s a frame, denoised: 1.33 h, USD 1.45; with 20% about
  AED 7. Measure the hardest frame (`render-engines-and-cost.md`).
- Finish: encode the sequence; for a longer post, `-stream_loop 3`
  repeats the clip; a 2-second looped clip is not a 15-second ad
  (`tool-ffmpeg-assembly.md`). Silent loops often post better with a
  quiet bed; the sound unit decides.
- Gate: seam score, no flicker (view frames 1, 2, N), no clipped
  highlights on the brand colour.

## 11. Choosing: what fits, what does not (4gx)

Starting points above are not choices. Say why the choice fits and why the
near alternatives do not.
- **Sine and linear periodic motion**: fits geometric loops that must
  be exact. Not for organic motion; use noise on a circle.
- **Noise on a circle**: fits drift, boil, breathing. Not for precise
  mechanical motion.
- **Swing**: fits flat marks and brand pieces. Not for gems or balls,
  which spin.
- **Kinetic grid**: fits architecture and tile themes. Not for a single
  hero object.
- **Audio-reactive**: fits music-led posts. Not for silent brand loops
  or any client without a licensed track.
- **Crossfade seam**: fits an unavoidable physics clip. Not when an
  exact seam is possible; a seam proven by score beats a hidden one.
