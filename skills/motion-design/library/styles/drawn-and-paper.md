# Styles: hand-drawn, paper and print

Read when the piece should look made by hand or printed.
[Which style](index.md) says which to pick.

Code draws lettering only: a figure, drawing, object or texture named
here is made by a picture model or supplied, and code only moves it. Plain
colour fields, gradients, wipes and bars of real figures may be code.

## Line boil, frame by frame

- Fits: craft, coffee, children's education, a maker's story.
  Not for: medical precision, finance or legal. [judgment]
- Recognised by: outlines that shimmer,
  smoke, sparks and speed lines drawn in the supplied or generated
  art (never by code), paper grain, slight off-register fills. [S50001]
- Build: in code, jitter the supplied outline three or four ways with
  small seeded offsets and cycle them, a new one each frame; multiply a grain at
  10 to 15 per cent (`grain` in the studio). [S50001][judgment]
- Timing: a new drawing every frame at 30 or more a second, never on
  twos or threes (5ai); a smear is one frame stretched 150 to 300 per cent.
  [S50001]
- Faults: jitter from unseeded randomness, so the render differs each
  time; boil on small text until unreadable. [judgment]
- Arabic: boil the outline of the whole word as one shape; dots must
  stay inside their place. [judgment]

## Cut-paper collage

- Fits: a magazine-like idea, culture events, book or food stories.
  Not for: clinical, government-facing or premium-minimal work.
  [judgment]
- Recognised by: photo cutouts with a rough white edge, halftone,
  torn paper strips, wrong scale on purpose, stop-motion steps.
  [S50001]
- Build: cutout layers (`cutout-in-scene`) with a white stroke of 2 to
  4 px, `halftone` over photographs only; use only the client's own
  pictures or ones we generate (4sd). [S50001][judgment]
- Timing: a new frame every time at 30 to 60 a second (5ai), jitter
  plus or minus 2 px, a paper flip or a hand laying the next piece as
  the join. [S50001]
- Faults: smooth motion (reads as a slide deck); a cutout with a
  ragged automatic mask. [judgment]
- Arabic: a torn strip holds one whole line; do not scatter letters as
  separate scraps. [judgment]

## Marker and whiteboard explainer

- Fits: explaining a process or a price model: insurance, fit-out,
  IT services, training. Not for: a fashion or hospitality mood.
  [judgment]
- Recognised by: a plain board or paper, a few marker colours, strokes
  drawn as the voice names them, one diagram that grows. [S50003]
- Build: `write-on` for words and `gfx-stroke` or `flow-diagram` for
  boxes and arrows; keep one camera over one large board. [judgment]
  A diagram is typesetting: type, rules and plain boxes, with no drawn
  object, figure or icon in it.
- Timing: a stroke ends as its word is said; 10 to 18 frames for a box,
  6 to 10 for an arrow head; hold a finished diagram 1 to 2 seconds.
  [judgment]
- Faults: a drawing hand that covers the words; a board that fills
  and never clears. [judgment]
- Arabic: strokes and arrows run right to left; the diagram's first
  box sits on the right. [judgment]

## Paper pop-up and cut layers

- Fits: a new venue, a school open day, a real-estate teaser drawn as
  a model. Not for: anything that must show the true finished unit.
  [judgment]
- Recognised by: flat layers that hinge up from a page with short
  cast shadows, soft paper colours, one page turn as the join.
  [S50003]
- Build: rotate each layer on its bottom edge in three dimensions, or
  scale vertically from the hinge; one light from the upper side.
  [judgment]
- Timing: a layer rises in 10 to 14 frames with one small overshoot,
  the next starts 3 frames later; page turn 18 to 24 frames.
  [judgment]
- Faults: shadows that do not grow with the rise; layers crossing each
  other. [judgment]
- Arabic: the book opens from the other side and pages turn the other
  way; check the hinge in the Arabic master. [judgment]

## Risograph print

- Fits: a community event, a cafe week, an art or book fair.
  Not for: brand colours that must match exactly. [judgment]
- Recognised by: two or three spot inks that overprint into a third,
  grain, slight misregistration, big flat shapes. [S50003]
- Build: draw each ink as a layer with multiply blending; offset the
  second layer 2 to 4 px; add `grain`. [judgment]
- Timing: 30 new frames a second (5ai); swaps of a layer as the
  accent, no soft cross-fades. [judgment]
- Faults: offset so large the type doubles; grain over small text.
  [judgment]
- Arabic: keep Arabic type on one ink only, so dots never split from
  their letter. [judgment]
