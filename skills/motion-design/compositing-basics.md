# Compositing basics: alpha, mattes, blends, masks

Verified: 2026-12-14

Read when two or more image layers must look like one picture.
Keying and rotoscoping are in [keying-and-roto.md](keying-and-roto.md);
tracking and repair in [tracking-and-repair.md](tracking-and-repair.md);
alpha in files in [transparency-and-delivery.md](transparency-and-delivery.md).
Colour management in the edit is video-editing's.

## Tool families

Layer-based tools (After Effects, Motion) stack layers in order. Node-
based tools (Fusion inside Resolve) connect operations in a graph
[S35][S34]. A code renderer stacks elements in order with blend and
mask properties. Write every rule below as numbers and layer order
so any of them can carry it out. Adobe After Effects behaviour is
`[unverified]` here: its help pages could not be opened.

## Alpha

Alpha is a fourth channel: 0 is transparent, 1 is opaque. Two ways to
store colour with it [S44][S28]:

- **Straight (unassociated)**: colour is stored at full strength, and
  alpha applied when composited: `out = fg x a + bg x (1 - a)`.
- **Premultiplied (associated)**: colour is already multiplied by
  alpha: `out = fg + bg x (1 - a)`.

Mixing them up makes dark fringes (a premultiplied file read as
straight keeps the dark) or bright fringes (the reverse). A hand-off
always states which. FFmpeg's decoders can be told the mode
(`premultiplied` or `straight`) when the file does not say [S28].
Edge pixels that are half transparent show it first.

## Mattes

A **matte** is an alpha taken from another layer or channel.

- **Alpha matte**: uses another layer's alpha. **Luma matte**: uses its
  brightness (white keeps, black hides). **Inverted**: the reverse.
- **Garbage matte**: a rough shape to drop whole areas (crew, rig).
- **Core and edge**: a hard inner matte for the body, a soft edge
  matte for hair and glass, combined. Edges are the work.
- Edge treatment, measured on a frame 1080 pixels wide (a 1920 x 1080
  frame is 1.78 times that; scale each pixel value by actual width over
  1080), starting values: shrink
  (choke) 0.5 to 1 px, feather 0.5 to 1.5 px, then match the plate's
  softness. [judgment]

## Blend modes

Values `a` (the layer) and `b` (below), 0 to 1. [judgment on use]

- Multiply `a x b`: shadows, dirt, texture on bright surfaces.
- Screen `1 - (1 - a)(1 - b)`: glow, light leaks, smoke on black.
- Add `a + b`: sparks and light; clips fast, so lower opacity.
- Overlay and soft light: contrast and colour tone on texture.
- Normal at less than 100 per cent: still the most honest tool.

State the colour space of the mix. Mixing in a non-linear space
darkens glows compared with a linear mix; match the other layers or the
look moves between tools. A glow that must be the same in code and in a
desktop tool is rendered once and shared.

## Masks

- Vector masks: closed paths. Animated masks interpolate points; the
  count of points must be identical at both keys.
- Feather: 0 for hard geometry, 2 to 6 px for organic shapes.
- Mask expansion animates as the path, not as scale of the layer.
- A reveal mask moves in the reading direction and has a defined end:
  the matte is full at the last frame (check the frame).

## Matching a layer to a plate

An inserted element fails when it differs from the plate in any of:

1. **Black and white points**: the darkest parts of the element within
   3 per cent of the plate's blacks; the whites no brighter than the
   plate's.
2. **Colour cast**: the element's neutral greys within 4 levels of
   the plate's neutral in each channel. [judgment]
3. **Light direction and softness**: the cast shadow falls the way
   the plate's do; shadow blur matches.
4. **Sharpness**: a 0.3 to 0.6 px blur on a crisp insert on a soft plate.
5. **Grain**: add the plate's noise to the insert at 1 to 3 per cent;
   renders from code are cleaner than footage. [judgment]
6. **Motion blur**: the same shutter angle as the plate (180 degrees at
   standard cinema practice) [S47][S46][S15].
7. **Depth**: atmospheric haze and a contact shadow where it touches
   a surface.
8. **Lens**: slight edge distortion or chromatic fringe if the plate has
   it.

## Working depth and order

- Composite at the delivery size or larger; never enlarge a raster
  insert.
- Smooth gradients and glows need 10 or more bits per channel or
  banding appears; add 0.5 to 1 per cent noise to hide steps.
- Order: plate, shadows, element, light wrap and glow, grain, final
  grade. Colour management and the grade are video-editing's.

## Checks

From code measures and the watching note:

1. Edge strip: sample 1 to 3 px outside the matte edge; luminance
   difference from the plate beyond 8 per cent flags a halo or dark
   edge.
2. Matched blacks, whites and neutral cast, as above, measured.
3. No pixel of the old layer visible past the mask edge.
4. Reveal mask is full on the last frame.
5. Believable result: `viewer-or-check`; a hard composite needs a
   second check by a blind model viewer.

## Failure modes

- A premultiplied file used as straight.
- Glow added over black and clipping into a flat white.
- An insert far cleaner than the plate (no grain, no softness).
- A drop shadow that points the other way.
- Mask points that differ in count: the path twists in between.

## Read today

`mix-blend-mode` blends an element with the content behind it in the
same stacking context; it is Baseline widely available since January
2020 [S12517]. Use `background-blend-mode` for an element's own
layers. In web builds, an `isolation: isolate` parent keeps a blend
from reaching the page behind.

## Choosing

The picks are judgment. [judgment]

- Straight alpha: fits delivery files (PNG, WebM, ProRes 4444) and
  most editors' import. Premultiplied: fits renders that already
  carry soft edges for a game or compositing tool. A wrong choice shows
  as a dark or bright fringe; test on a light and a dark ground.
- Luma matte against alpha matte: luma fits a grey ramp or a text
  cut-out; alpha fits a clean shape layer. Near alternative: a mask.
- Blend modes: multiply fits shadows and grain on light grounds;
  screen fits light, glow and fire on dark grounds; overlay fits
  contrast and colour grade. Do not use blend modes for delivery to
  a web page when a pre-rendered file works the same, because blends
  cost on a low phone.
- Mask (vector) against matte (pixel): a mask fits a shape you can
  draw; a matte fits hair, smoke and glass. Keying and roto have
  their own file.
- Working in linear against display values: light adds correctly in
  linear; for a motion graphic with no photographic light the
  display space is fine and simpler.

Traps: a fringe from premultiply done twice; a blend on a layer
with no isolation group; a matte edge at exactly 1 px with no
feather in a 4K render.
