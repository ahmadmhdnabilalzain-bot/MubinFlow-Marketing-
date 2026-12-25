# Matte quality

Verified: 2026-12-06

## When to use

Any time a subject is separated from its plate: a cut-out, a key, a
model's segmentation or a hand roto. Not for shape masks used only for
soft local corrections.

## The parts of a matte

- **Core**: the body of the subject, fully opaque.
- **Edge band**: where the subject turns to the background; soft where
  the subject is soft (hair, fabric, motion blur).
- **Garbage matte**: a rough shape that removes what is certainly not
  the subject [S3].
- **Hold-out**: a shape that keeps part of the plate in front of the
  inserted subject (a hand, a cup rim).

Rotoscoping, in effects work, is making a matte by hand for an element
on live footage [S4]. A travelling matte is one that changes from frame
to frame [S3].

## Measures at a frame 1080 px wide (a 1080 x 1920 vertical)

All starting values. [judgment] The motion-design pack has the key
procedure; these are the pass marks this role applies to any matte.

- Core holes: fewer than 0.2 per cent of core pixels below 0.98 alpha.
- Background clear: fewer than 0.2 per cent of background pixels above
  0.02 alpha.
- Edge band, alpha 0.05 to 0.95: 2 to 4 px on a sharp subject; up to
  10 px on blur or hair; thicker than that is a soft matte.
- Halo: mean colour of a 2 px band outside the matte against the plate
  within 6 levels (of 255).
- Fringe: in a 3 px band, the old screen or background channel above
  the others by no more than 8 levels.
- Area change frame to frame under 2 per cent for a subject not moving
  into or out of frame; more is flicker.
- Edge toggling: count of band pixels that jump between 0.05 and 0.95
  on consecutive frames; a rising count is shimmer.

## How to test

1. On three flat backgrounds (black, mid grey, white) and on the real
   plate, at 200 per cent on the hardest edge.
2. Sampled frames: first, middle, last and the hardest. A series for
   shimmer on a moving shot.
3. Phone-size view at normal speed: a matte that passes the numbers and
   shimmers at speed fails.

## When the standard move is wrong

- A hard edge on a soft plate looks cut out; blur the matte edge to
  the plate's softness, and add the plate's grain to the subject.
- A very clean matte on a hairy subject is a fault: lost hair makes a
  helmet. Keep the hair band wide.
- A model's matte at full resolution on a 4:2:0 source: chroma has half
  the resolution each way [S27], so colour edges are soft; trust luma
  for the edge and keep chroma edges wider.
- A glass or a liquid: the matte is not the problem; the refraction is.
  Do not key them; use a plate made for them.

## Worked mini-example

A bag of beans, cut from a photograph on a white sweep, goes on a dark
generated counter. On black the edge shows a 3 px bright fringe (old
white): mean colour of the outside band measures 21 levels over the
plate, limit 6. Remedy: choke 1 px, decontaminate colour from the edge,
feather 1 px. Remeasure: 4 levels. Pass; hair-like fibres at the top of
the bag are held for machine check.

## Failure modes

- Matte tested only on grey.
- Choke for the halo and then loss of fine detail: tune both.
- Alpha mixed up (straight versus premultiplied) [S1]: see
  [alpha and colour](alpha-colour-and-bit-depth.md).
