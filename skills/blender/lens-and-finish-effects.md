# Lens and finish effects

Verified: 2026-12-10 (Blender 5.3).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: glow, grain, depth of field, motion blur, denoising, and
what makes a node tree read as expensive or cheap. Effects named here
are compositor effects; the engine builds only what
engine-support.md lists, so every effect below is a separate pass
until the engine lists it.

Fits: glow, grain, depth of field, motion blur and denoising, and what makes a
node tree read as expensive or cheap.

Not for: an effect the engine does not list (engine-support.md); that is a
separate pass, not an engine step.

## The rule that decides most of it

Add an effect only where it does a job: separate foreground from
background (depth of field), connect light to the lens (glow), unify
sources (grain), make speed read (motion blur), hide a seam (blur,
light leak). An effect added "to make it look cinematic" is the cheap
tell. [judgment]

## Glow and bloom

- The Glare node adds Bloom, Ghosts, Streaks, Fog Glow, Simple Star
  and a Kernel mode; it has threshold, smoothness, strength, size and
  quality controls, and outputs the image, the glare alone and the
  highlights [S31].
- 5.3 adds Bloom as a one-click built-in effect in the compositor's
  effects stack [S5].
- Rules: threshold above diffuse white so only real highlights
  bloom (in scene-linear, above 1.0); size small (1 to 3% of frame
  height); strength low enough that blacks stay black; do not bloom
  a white page or a white shirt. [judgment]
- Fog Glow is more physically accurate than Bloom, costs more time
  [S31]; use it for hero frames.
- Quality High is for final; Medium or Low for preview [S31].

## Grain

- The latest manual documents a Film Grain node with presets from 8 mm
  to 35 mm stocks, ISO and coarseness controls and an Animated toggle
  [S30]. It is not in the 5.3.1 module: `nodes.new` of
  `CompositorNodeFilmGrain` fails (tested) [S40]. Do not plan on it
  for a 5.3 job. Build grain from a White Noise texture node, animated
  through its W input, blurred 0.3 to 0.6 pixel and mixed at 3 to 8%
  with Overlay or Soft Light, or add grain in the delivery encode.
  [judgment]
- Why: grain hides banding, unifies filmed, generated and 3D
  layers, and stops compressed skies posterising. Add it last, before
  the encode, at the delivery size.
- Rules: animated on; amount just visible on a still at 100%, gone
  at phone size; none on graphics-led films with flat colour, where
  it fights the brand. [judgment]
- Grain on top of a denoised plate looks right; grain on top of a
  noisy plate doubles the noise.

## Depth of field

- Real DoF from the render (Cycles, EEVEE) is better than the
  Defocus node. The Defocus node blurs by a Z map and offers bokeh
  shapes (disk, 5 to 8 blades), f-stop and a max blur clamp; it is a
  post-processing simulation and says so [S29].
- Z-map pitfall: values outside the expected range become huge blur
  radii and processing time explodes [S29]. Normalise the Z pass and
  set Max Blur.
- In EEVEE, blended materials are not handled by the post-process
  blur; use the sample-based method by setting Max Size to 0 [S25].
- Rule: separation, not blur for its own sake. Product hero shot: a
  focus plane on the label, background 4 to 6 times softer than the
  subject's edge. [judgment]

## Motion blur

- A 180-degree shutter (shutter 0.5 of a frame) is the default look.
  Fast whip joins and 3D moves need it; a still graphic does not.
- Vector blur from a vector pass is fast and fails at overlaps and
  edges; true render motion blur in Cycles is accurate and costs time.
  Use vector blur for graphics moves, render blur for a hero move.
  [judgment]
- A missing blur on a fast move reads as judder; too much reads as
  smear (motion-design `principles-as-numbers.md`).

## Denoising

- Cycles noise: render with a noise threshold (adaptive sampling) and
  denoise. The Denoise node uses Open Image Denoise; supply the
  Denoising Albedo and Normal passes to keep detail, else the image
  softens [S32].
- Prefilter Accurate is more detailed but slower; Fast is blurrier;
  None needs noise-free input passes [S32].
- Denoise live-action plates in a separate job; the engine does not
  (engine-support.md).

## Lens extras

Chromatic aberration at 0.2 to 0.6 pixels at the frame edge, a faint
vignette (under 15% at the corner) and soft halation are acceptable
on lifestyle films; remove them from a product film that must show
exact colour. [judgment]

## Node trees that read as expensive

- Few nodes, each with a job: grade, one blur, one glare, grain.
- Colour work before effects; effects in scene-linear; grain last.
- Everything dialled low: effects felt, not seen.
- Cheap tells: a lens-flare star on everything, stacked glows,
  blur on a sharp product, vignette at 40%, grain on flat vector
  type, an LUT slapped on without checking skin.

## Failure modes

- Bloom clipping to white: threshold too low or highlights clipped
  before the effect.
- Banding after glow: 8-bit encode; add grain, raise bit depth.
- Defocus halo around a sharp subject: a bad Z edge; blur the Z map
  slightly or render DoF.

## Checks

Compare crops at 100% of three frames with and without each effect;
write what the effect added. An effect with no written reason is
removed. Sharpness, bloom taste and grain look are
`viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- An effect that separates, connects, unifies or hides: use it;
  not one added to "look cinematic".
- Depth of field: in the camera for a hero frame; in the
  compositor for a layer shot or a draft.
- Motion blur: in the render for physical motion; not a vector
  blur on a very fast whip.
- Grain: one pass at the end for unity; not on a noisy plate.
- Near alternative: grade and grain in Resolve or the finishing
  engine's layers, when the shot is not rendered here.
