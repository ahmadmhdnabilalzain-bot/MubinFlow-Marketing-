# Keying, masks and rotoscoping

Verified: 2026-12-10 (Blender 5.3).

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: removing a background, isolating a subject, garbage
mattes, edge repair. The engine does not build a local grade or a
`fix` step (engine-support.md), so a key is a separate compositor job
whose output returns as a picture or film layer.

Fits: removing a background, isolating a subject, garbage mattes and edge
repair, as a separate compositor job.

Not for: a local grade or a `fix` step in the finishing engine, which it does
not build (engine-support.md).

## Decide first: key, roto or reshoot

- **Key** when the backdrop is a lit, even green or blue: one
  colour, no hair against a similar colour, a subject at least one
  metre from the screen to avoid spill. [judgment]
- **Roto** (a drawn mask, animated) when the backdrop is not a key
  colour: cost scales with frames and edge length. Over about 5
  seconds of complex edge it is cheaper to reshoot. [judgment]
- **Reshoot or regenerate** when green reaches the subject's edge
  (reflective jewellery, a glass bottle, wet hair, fine hair
  against a bright screen) or the screen is under 2 stops
  difference in light across its width. [judgment]

## The Keying node

One node performs chroma keying and despill [S16]. The order that
works:
1. **Key colour**: sample the screen at its mid-tone, not its
   brightest or darkest patch.
2. **Screen balance**: set so the matte is solid in the subject and
   clean in the screen; view the matte alone, not the composite.
3. **Clip Black and Clip White**: tighten to lift stray grey out of
   the screen and fill holes in the subject. Detected edges are not
   subject to these clips, which preserves fine edge detail [S16].
4. **Despill**: remove screen colour from the subject; check hair and
   skin edges, white clothing and the product's shadows.
5. **Edge**: erode or dilate by fractions of a pixel, then feather;
   the feather falloff rate controls edge detail [S16].
6. **Light wrap**: blend a blurred background into the subject's
   edge (see below).

Done when: the matte alone, shown in white on black, has no grey in
the subject, no white specks in the screen, and a hair edge that
reads as hair at 100% zoom on three sampled frames across the shot.

## Masks and rotoscoping

- Draw masks on key frames and let the spline interpolate between
  them; add a key frame where the edge turns, not at fixed intervals.
- Keep points few: 10 to 20 points for a person; more points make
  wobble. [judgment]
- Track the mask to a point track when the subject only translates
  (tracking-and-stabilisation.md), then correct by hand at the ends.
- Mask feather is not blur: feather in the mask, and add motion blur
  to the matte if the subject moves fast, else the edge looks
  stuck-on.
- Garbage mattes: a loose mask that removes the rig, edges of the
  screen and stand. Always add one before keying.

## Compositing the keyed subject

1. Colour-match first: the subject's black and white points, then
   its colour, to the new background, in the working space
   (colour-ocio-aces.md).
2. **Light wrap**: blur the background by 20 to 60 pixels at 1080p,
   multiply by the inverse of the matte inset, add at 10 to 30% over
   the subject's edge. [judgment]
3. **Shadow and grounding**: a subject on a new floor needs a contact
   shadow and a softer cast shadow; without them it floats.
4. **Grain and softness**: match the subject's grain and sharpness to
   the plate; a sharp subject on a soft background reads as cut-out.
5. **Motion blur**: match the plate's shutter.

## Cheap tells

- A thin bright or dark outline round the subject (a fringe).
- Hair that is a hard cut-out with no semi-transparent strands.
- Green or blue tint on shiny surfaces and in the shadow side of
  skin.
- Perfect edge on a moving hand while the rest of the frame blurs.
- No shadow where the subject meets the ground.

## Failure modes

- Flicker in the matte: the screen lighting changed or the key
  colour is sampled from a patch with noise; denoise before keying
  (lens-and-finish-effects.md).
- Spill on a white shirt: despill first, then colour correct; do not
  crush the matte to hide it.
- Tracking slips on a long shot: split into segments with their own
  tracks.

## Checks the agent can run

- Alpha histogram: share of pixels between 0.05 and 0.95 inside the
  subject should be small (under 2% of the subject area) away from
  hair and motion blur. [judgment]
- Difference between adjacent-frame mattes on a static subject
  should be near zero; spikes mark flicker.
- Sample frames at the first, middle and last frame of every move.
Edge quality at pixel level is `viewer-or-check`; the agent never
asserts a key is clean from numbers alone.
