# Framework: optical correction

Verified: 2026-12-14

## When to use

Use it after construction and before the size test. A mark measured
as equal can look unequal; correction draws things differently so they
look the same. Correct only what the eye sees at the stated sizes, and
keep a record of each change so it can be undone.

## How

Tool steps in `packages/vector-kit` (names as exported):
`overshoot` and `applyOvershoot` for round and pointed forms,
`compensatedStroke` for thin weights, `inkTraps` for sharp corners,
`visualCentre` and `centreVisually` for balance. Keep your own record
of what moved; the functions do not write one.

1. Overshoot. A round or pointed shape that sits on the same line as a
   flat one looks smaller, so it is drawn a little past the line. In
   type, a round capital often extends about 1 to 3 per cent of the
   height past a flat one; one reference text suggests 3 per cent for
   O and 5 per cent for A [S18][S17303][judgment]. Google Fonts confirms
   the purpose,
   that round and pointed forms pass the line so they look aligned,
   and gives no number [S17303], so the numbers stay a starting
   point. For a mark, start at 2 per cent for
   a circle on a flat baseline and 4 per cent for an apex [judgment],
   then judge at 24 px.
2. Equal does not look equal. The same passage notes that squeezing a
   square by about 1 per cent helps it read as a square
   [S18][S17303][judgment]. Treat
   any "equal" pair (two stems, two gaps) as a prompt to look, not a
   number to keep.
3. Stroke compensation. Horizontals look heavier than verticals of the
   same width, and crossings and joins gather ink. Thin horizontals
   about 5 to 10 per cent lighter than the stems, and thinned joins,
   are common starting points [judgment]. At small sizes reverse the
   idea: thicken thin strokes until the lightest part is at least one
   device pixel at the smallest size [judgment].
4. Ink traps. Notches cut into corners where two strokes meet, made so
   that spread ink fills them instead of blurring the edge; they are
   for small sizes on soft paper and are often absent from versions
   made for screens [S19][S19100]; Google Fonts places them in type for small
   sizes [S15205]. Add traps only to a print-small or
   embroidery form, never to the screen master [judgment].
5. Visual centring. A shape's bounding-box centre is not its visual
   centre: a triangle looks centred higher than its box centre, a
   circle beside a square needs more width. Centre on the area centroid
   first, then move by eye by no more than a few per cent of the frame
   [judgment]. Test by placing the mark in a circle crop and in a
   square tile.
6. Cross-script balance. Correct Arabic and Latin against each other,
   not against the grid; see the Arabic and Latin matching framework.
7. Record each correction in the sheet: what, how much, why, at which
   size it shows.

## Check

- Render the mark at 80, 32, 24 and 16 px with `smallSizeCheck`. A
  correction that is invisible at 80 and decisive at 24 is right.
- Flip the mark horizontally and look again: a lopsided weight shows.
  Do not flip an Arabic or directional mark for the final.

## Worked mini-example

Tamar Bakery (fictional) uses a round loaf shape on a flat baseline
beside a square wordmark block. Both are 100 units high; the loaf looks
small, so it is drawn at 102 and the block is left at 100. The thin
steam line is 1.5 units at 80 px and vanishes at 24 px, so the small
form thickens it to 2.5 units and drops the second steam line.

## Failure modes

- Correcting by number only, never looking at 24 px.
- Ink traps on a screen master: odd notches at 400 per cent zoom.
- Corrections applied to a raw trace: make the clean vector master
  first (5be).
- No record: the next revision undoes the correction.

## Vendor numbers, read 14 Dec 2026

- Google's Fonts Knowledge defines overshoot as the part of a form that
  passes the flat line so that curved, pointed and flat forms look
  aligned; without it the eye reads the round form as shorter [S15201].
- Material Design 2 sets its keylines so unlike shapes look alike in
  weight: a square 18 dp, a circle 20 dp, a rectangle 16 by 20 dp, in
  a 20 dp live area inside a 24 dp icon [S15200]. A circle of equal
  area to an 18 dp square is 20.3 dp across (side times 1.128), so
  Material's 20 is a hair under equal area [computed]. Use equal area
  as the start for any pair of unlike shapes, then judge by eye.
- The same page says any correction must use the base geometric forms
  and must not skew or distort them [S15200]. A correction moves a
  node; it never stretches a whole shape.
- It keeps a 2 dp stroke, and drops to 1.5 dp where a complex form
  (a paperclip, waves) cannot fit curves at 2 [S15200]. Thinning
  is the exception, recorded, never the default.
- An ink trap is negative space at a join for pooling ink; Google
  notes it survives in cuts made for small sizes [S15205].

## Equal-area starts for unlike shapes [computed]

Fix the square at side a. Equal area gives: circle diameter 1.128a;
equilateral triangle side 1.52a; a regular hexagon across-corners
about 1.24a. These are starts. A triangle or hexagon also looks
lighter at its points, so add 2 to 4 per cent at the vertices only
if the 24 px render still looks small [judgment].

## Method the best specialists use

1. Draw the uncorrected master and keep it as a locked layer.
2. Place unlike shapes on equal-area keylines first.
3. Correct one thing at a time, render at 24 px, compare to the locked
   layer, keep the change only if you can see it there.
4. Blur the 24 px render by a pixel; the weight that survives is the
   weight the eye reads. A form that disappears is too light.
5. Look at it flipped, upside down and in grey; imbalance shows when
   meaning is removed.
6. Write the change list on the sheet (what, how much, at which size).

## Traps

- Overshoot on a mark that sits inside a box: the round form pokes out
  of the crop. Overshoot only where it meets a shared line.
- Optical centring a directional mark (an arrow, an Arabic letter
  with a tail): centre on its mass, not its tip.
- Correcting the Arabic by the Latin's overshoot: Arabic joins on its
  own line; see the matching framework.
- Keeping an ink trap in an SVG for a favicon: it shows as a nick.

## Choosing

- Equal-area keylines: fits a set of marks or icons sharing one frame.
  Near alternative, same bounding box: why not, a circle then looks
  small beside a square.
- Overshoot: fits round or pointed forms on a shared line. Not for a
  mark alone in a field; the line is not there to be read against.
- Stroke thinning below the base weight: fits one detailed icon at
  large size. Not for a favicon; thicken there.
- Ink traps: fits a small print or embroidery cut. Not for the screen
  master.
