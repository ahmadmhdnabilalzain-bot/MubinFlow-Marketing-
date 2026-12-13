# Framework: optical correction

Verified: 2026-12-11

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
   O and 5 per cent for A [S18]. For a mark, start at 2 per cent for
   a circle on a flat baseline and 4 per cent for an apex [judgment],
   then judge at 24 px.
2. Equal does not look equal. The same passage notes that squeezing a
   square by about 1 per cent helps it read as a square [S18]. Treat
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
   made for screens [S19]. Add traps only to a print-small or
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
- Corrections applied to a traced bitmap: the shape is wrong already.
- No record: the next revision undoes the correction.
