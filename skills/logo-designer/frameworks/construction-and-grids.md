# Framework: construction and grids

Verified: 2026-12-14

## When to use

Use it to build a letterform from a few simple shapes, or to clean
the vector master of a generated symbol (5be; code draws no symbol),
before any optical correction. A mark drawn on a grid can be rebuilt,
checked and explained; a mark drawn by eye cannot. Do not use a grid
to justify a shape that looks wrong: the eye wins (see optical
correction).

## How

Tool step: `packages/vector-kit` `constructionGrid` returns concentric
circles with axes and diagonals; `goldenGrid` and `modularGrid` return
the other guide shapes, to draw on.

1. Pick the module. Take the smallest feature that must survive at
   16 px (a stem, a gap, a counter) and call it 1 unit. Every other
   measure is a whole number of units [judgment].
2. Choose one grid family, not three:
   - Modular: a square of 8, 12 or 16 units a side; stems, gaps and
     radii are whole units. Best for monolinear and Kufic-leaning
     marks [judgment].
   - Circle set: one base circle and its halves, doubles and
     tangent neighbours; arcs are cut from these circles only. Best
     for round and monoline marks [judgment].
   - Golden: radii or rectangles stepped by 1.618. Use it as a way to
     get proportions that differ, not as proof of quality; no study
     is cited here, so the ratio is a tool for variety [judgment].
3. Set the frame: the mark's bounding square, an inner safe square
   (the part that must stay visible when cropped to a circle), the
   centre axis and the baseline. The frame is a sheet in the file, not
   part of the mark.
4. Draw with few anchor points. Place each node at an extreme of a
   curve (top, bottom, left, right) or at a grid crossing; handles
   horizontal or vertical. A mark above about 40 nodes needs a reason
   [judgment].
5. Build by addition and subtraction of whole shapes (union, difference)
   and keep the construction layer. Reviewers must be able to see how
   it was made.
6. Fix the stroke logic: one stem width, one terminal style (flat,
   round or angled), one corner radius. Write the three values on the
   sheet.
7. Freeze the geometry as outlined paths. The brand kit refuses live
   text and an embedded bitmap, so the final shape is
   always paths [judgment from the kit's own refusals].

## Sizes of the construction

- Draw large (a 1000 unit square), judge small. Render the 16, 24, 32
  and 80 px set with `smallSizeCheck` before the grid is declared
  done; a grid that looks right at 1000 and fails at 24 is changed
  [judgment].
- Keep keylines for common frames: a circle, a square, a portrait and
  a landscape rectangle. Marks of different shapes sit in the same
  frame at different filled areas so that none looks larger than its
  neighbours [judgment].

## Worked mini-example

Daleel Home Care (fictional): the generated roof-and-notch symbol. Module 1 unit
= the notch width. Frame 16 by 16 units. The roof is two strokes of 2
units at 45 degrees from a 12 unit baseline; the notch is a 2 by 2
square cut from the right stroke. Every node sits on a whole unit, so
a revision such as "thicker roof" is one number, and the 16 px render
keeps the roof line.

## Numbers

No external source backs a ratio or a node count here; each is a
working start tagged judgment. Do not quote one to a client as a rule.

## Failure modes

- A golden-ratio drawing sold as proof: the client cannot test it.
- Three grids layered to excuse every curve.
- Nodes off the extremes: curves wobble when the mark is scaled.
- Construction guides left visible in the export.

## Vendor grids, read 14 Dec 2026

- Material Design 2 builds a 24 dp icon on a 20 dp live area with 2 dp
  padding, and gives keyline shapes: square 18 dp, circle 20 dp,
  portrait rectangle 16 by 20, landscape 20 by 16 [S15200]. It sets
  stroke 2 dp, outer corner radius 2 dp, inner corners square, and
  asks for icons on whole pixels [S15200]. A dense layout uses a 20 dp
  icon with a 16 dp live area [S15200].
- Apple sets the app icon layout at 1024 by 1024 px for iOS, iPadOS,
  macOS and visionOS, 1088 by 1088 for watchOS and 800 by 480 for
  tvOS, and masks the corners itself [S15206].
- A lockup is a fixed arrangement: its size, spacing and position are
  the lockup, so the grid belongs with it [S15202].
- A logotype may be custom lettering, not the name typed in a font
  [S15203]. Build the letters on the grid, not just place them.

## Methods the best specialists use

1. Build on a small unit, not on the golden ratio. Material's 2 dp
   unit gives every measure a whole number; one unit change moves
   everything together [S15200].
2. Snap nodes to whole units at the master size and to whole pixels at
   the smallest size; check by exporting at 16 px.
3. Keep the keyline layer in the working file, hidden in the export.
4. Test the grid by cropping the mark to a circle, a rounded square
   and a square; if one crop cuts a feature, the safe square is wrong.
5. Draw a second grid for the small form; do not scale the large one.

## Traps

- Grid fits the mark but the Arabic name sits off it; give the Arabic
  its own baseline and stem on the same module.
- A grid with a unit that no output can show (0.37 px).
- Hand-nudged nodes after grid snap, so the record no longer matches.

## Choosing

- Modular unit grid: fits icons, monolinear and geometric Kufic marks.
  Near alternative, circle set: why not, a square mark gets fussy arcs.
- Circle set: fits round badges and seals. Not for a long wordmark.
- Golden ratio: only as a source of varied proportions; no source here
  shows it makes a mark better [judgment].
- No grid, drawn by eye: fits hand lettering; then the check is optical
  correction at 24 px, and the shape is drawn once, in outline.
