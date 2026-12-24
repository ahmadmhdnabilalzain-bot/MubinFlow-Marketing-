# Styles: flat, line and geometry

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read when the piece needs a named look built from shapes and lines.
[Which style](index.md) says which to pick. Each entry is a recipe to
start from, never a copy of a studied piece.

Code draws lettering only: a figure, drawing, object or texture named
here is made by a picture model or supplied, and code only moves it. Plain
colour fields, gradients, wipes and bars of real figures may be code.

## Flat vector

- Fits: an app, a service, a how-it-works for clinics, delivery,
  banking and training. Not for: food, property or luxury goods, where
  the buyer must see the real thing. [judgment]
- Recognised by: flat fills, five or six colours, no gradient, clean
  negative space, parts that enter with a bounce. [S50001]
- Build: supplied or generated shapes and figures, moved by frame number
  (`puppet` for a figure's parts); one continuous
  camera (`camera` family) and one shape that carries each join
  (`shape-wipe`). [S50001][judgment]
- Timing: overshoot curve cubic-bezier(0.34, 1.56, 0.64, 1); stagger 2
  to 4 frames at 30 fps; squash and stretch about 10 per cent; only the
  main thing moves. [S50001]
- Faults: everything bouncing at once; a gradient slipping in; scale
  from zero on the client's logo. [judgment]
- Arabic: set words as whole lines that pop as one shape; never
  bounce single letters. [judgment]

## Line art, one continuous line

- Fits: architecture, jewellery, fit-out, finance, a logo story.
  Not for: an offer with a price and a date, or any piece that must be
  read in two seconds. [judgment]
- Recognised by: one line weight, one or two colours, the line never
  stops: the tail of one figure starts the next; a fill at the end.
  [S50001]
- Build: SVG path with dash offset (`write-on` for a word; a supplied or
  generated line drawing for a shape); plan the whole path first; a camera that
  tracks the drawing point, then pulls back to the full drawing. [S50001]
- Timing: draw speed cubic-bezier(0.65, 0, 0.35, 1), slower at
  corners; 2 to 4 px at 1080 wide, round caps; finished segments fall to
  about 35 per cent as the camera leaves. [S50001]
- Faults: a jump between figures; line width changing with zoom; a
  wobbly traced path. [judgment]
- Arabic: draw the outline of the whole shaped word, right to left, so
  joins stay whole (`write-on` does this). [judgment]

## Shape morph

- Fits: a range of services or a journey where one thing becomes the
  next (cup to pin to mark). Not for: a logo whose rules forbid
  distortion. [judgment]
- Recognised by: one hero shape that becomes six to eight meaningful
  icons on the beat, each through a simple middle shape. [S50001]
- Build: `path-morph`; give both paths the same point count and the
  same start corner; morph A to circle, circle to B. [S50001]
- Timing: 8 to 12 frames each half; cubic-bezier(0.7, 0, 0.3, 1) with
  3 frames of rest at both ends; 10 to 15 per cent squash. [S50001]
- Faults: knots at the midpoint; check a still of every midpoint.
  [S50001]
- Arabic: do not morph letters or words; morph the shape beside them
  and cut the word in. [judgment]

## Geometric grid poster

- Fits: a gallery, a design studio, a school, an event programme, a
  confident retailer. Not for: warm hospitality or health. [judgment]
- Recognised by: circles, triangles and squares on a strict module
  grid, a few primary colours with black on cream, mechanical moves on
  the beat, the poster settles at the end and pushes in
  from 1.00 to 1.05. [S50001]
- Build: supplied or generated shapes on modules of one size; every move is a
  whole number of modules and lands on a grid line. [S50001]
- Timing: 120 bpm, one move a beat (15 frames at 30 fps); ease in and
  out or linear, no overshoot; pivots alternate between own centre,
  corner and frame centre. [S50001]
- Faults: a soft overshoot; a shape resting off the grid; four
  colours becoming nine. [judgment]
- Arabic: a heavy Arabic face set horizontally, sized on the grid;
  never stack Arabic letters vertically. [judgment]

## Pictogram motion

- Fits: facilities, safety, clinics, transport, event wayfinding.
  Not for: a brand that sells through faces and feeling. [judgment]
- Recognised by: figures made of the same head circle and limb bars,
  one colour on a calm ground, actions read in silhouette. [S50003]
- Build: `puppet` parts rotating on fixed pivots; reuse one figure and
  change only its pose. [judgment]
- Timing: a pose change in 6 to 8 frames, hold 12 to 18 so it reads;
  ease out, no bounce. [judgment]
- Faults: limbs detaching at the pivot; two figures moving at once.
  [judgment]
- Arabic: the figure walks and reads from right to left in the Arabic
  version; mirror the scene's direction, never the letters. [judgment]
