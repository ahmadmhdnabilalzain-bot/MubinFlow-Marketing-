# Framework: construction and grids

Verified: 2026-12-11

## When to use

Use it to build a symbol or a letterform from a few simple shapes
before any optical correction. A mark drawn on a grid can be rebuilt,
checked and explained; a mark drawn by eye cannot. Do not use a grid
to justify a shape that looks wrong: the eye wins (see optical
correction).

## How

Tool step: `packages/vector-kit` `constructionGrid` builds the guide
set (circles, golden and modular grids) on paper.js and returns the
shapes to draw on. Names follow the VK1 brief; check the package index
for the exact export once it lands.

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
   text, an embedded image and a traced bitmap, so the final shape is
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

Daleel Home Care (fictional): a roof and a wrench notch. Module 1 unit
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
