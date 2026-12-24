# Framework: marks for foil, emboss, weave, metal and thermal

Verified: 2026-12-14

## When to use

Use it when a mark is made by a process with a physical floor: hot
foil, blind emboss, woven label, embroidery, stamped or cut metal,
a thermal print head. The test sheet shows the screen; this shows the
maker. Every number below is a starting value, written to be asked
and proved, never quoted to a client as a fact.

## Ask, then prove

1. Give the client the questions for each maker, in writing: the finest
   positive line, the finest gap, the smallest isolated dot, the
   smallest closed counter, the material and its thickness. Record the
   answer, the maker and the date.
2. Convert each number to master units (below) and mark every figure
   in the spec "to confirm with the maker's proof".
3. The client asks the maker for a proof on the real material: a foil
   strike-out on the box board, an emboss die test, a woven strike-off,
   a stitch-out, a cut sample. Photograph it beside a ruler at true
   size.
4. Keep the proof beside the route. A number that has not been
   proved is stated as a norm and says so.

Source of the physics: foil is transferred by a heated die through a
carrier film, so fine gaps close and fine lines break [S34][S19118]; a thermal
head prints a grid of dots at a fixed pitch [S36][S19117].

## Master units

Draw the master on a 100-unit-wide module. For a use at W mm wide,
1 unit is W / 100 mm, and a maker's minimum m mm is m / (W / 100)
units. Every spec below is that arithmetic.

| Use | Width | 1 unit | Maker's line | In units |
|---|---|---|---|---|
| Foil | 28 mm | 0.28 mm | 0.3 mm line, 0.4 mm gap | 1.07; 1.43 |
| Emboss | 18 mm | 0.18 mm | 0.5 mm raised line | 2.78 |
| Weave | 22 mm | 0.22 mm | 0.35 mm yarn | 1.59 |
| Thermal | 9 mm | 0.09 mm | 0.125 mm dot at 203 dpi | 1.39 |

### The inverse: the smallest width a master can take

Method: the master's finest stroke is f units, so its share of the
width is f / 100. A maker needs m mm, with the 1.15 margin below.
So **W = 1.15 x m / (f / 100)** mm, rounded up, and the larger W of
the stroke test and the gap test governs. Worked for a master whose
finest stroke is 1.5 units and finest gap 2.0 units:

| Maker | Needs (m) | W from stroke | W from gap | Smallest W |
|---|---|---|---|---|
| Foil | 0.3 line, 0.4 gap | 23 mm | 23 mm | 23 mm |
| Emboss | 0.5 line, 0.5 gap | 39 mm | 29 mm | 39 mm |
| Weave | 0.7 (two yarns) | 54 mm | n/a | 54 mm |
| Embroidery | 1.0 satin | 77 mm | n/a | 77 mm |
| Thermal | 3 dots, 0.375 | 25 mm | 19 mm | 25 mm |

Thermal takes no 1.15 margin because the mark is redrawn on the dot
grid; below its W the 1-bit redraw replaces the master. Below any
other W the master is thickened (a second optical size) or the use is
refused; say which. The inputs are norms: confirm every m with the
maker, and rerun the sum with their figure.

### Price of a design choice

A design choice that adds a gap or thins a stroke (a keyline between
two tones, a hairline outline, a cut-out) is costed, not described.
Rerun W = 1.15 x m / (f / 100) with the new finest gap or stroke (f
after the change) for each maker in the table, and report the new
smallest width per process in mm, beside the old one. The choice is
costed when the answer is a table of widths, not a phrase such as
"areas shrink, a seam shows". If a width passes the smallest use on
the usage list, the choice is refused or a thickened optical size is
drawn for that use; say which.

Worked case (Safa Textiles, fictional): a two-tone mark whose finest
stroke is 1.8 units and whose tones touch, with a finest gap of 2.4
units. Adding a keyline gap of 0.8 units between the tones makes the
finest gap 0.8; the stroke stays 1.8.

| Maker | Needs (m) | Before (mm) | After (mm) |
|---|---|---|---|
| Foil | 0.3 line, 0.4 gap | 20 | 58 |
| Emboss | 0.5 line, 0.5 gap | 32 | 72 |
| Weave | 0.7 (two yarns) | 45 | 45 |
| Embroidery | 1.0 satin | 64 | 64 |
| Thermal | 3 dots, 0.375 | 21 | 47 |

The gap, not the stroke, now governs foil, emboss and thermal. A
woven or stitched use ignores a gap of this kind, so only the first,
second and last rows move. The label on the Safa shirt cuff is 25 mm,
so foil, emboss and thermal fail there: the keyline stays on the 80 mm
and wider uses, and the cuff gets the one-tone small master
[judgment].

Margin first: draw the finest stroke at least 1.15 times the maker's
line and the finest gap at least 1.15 times the maker's gap, for
spread and registration. Foil: line at least 1.2 units (0.34 mm),
gap at least 1.6 units (0.45 mm) [norm, confirm].

## Hot foil (28 mm)

- The finest stroke at 28 mm is a number in the spec: 1.2 units =
  0.34 mm. A hairline drawn at 1.0 unit (0.28 mm) is below the
  maker's 0.3 mm and breaks.
- Foil spreads into gaps; ask the maker for the spread in the proof.
  A starting value is 0.05 mm each side [norm, confirm], so a 0.4 mm
  gap can close to 0.3 mm.
- Black stock takes foil well and shows every closed counter.

## Blind emboss (18 mm)

- A raised line of 0.5 mm is 2.78 units. The thin parts of the master
  (the Arabic joins, the serif hairlines) are thickened in a second
  optical size to at least 3 units (0.54 mm). Stems stay at their
  ratio; only the thins move.
- Gaps between raised lines at least equal to the line, 3 units
  [norm, confirm]. Round the corners: a sharp inside corner fills.
- Deboss and emboss use different dies; state which.

## Woven label (22 mm)

- A yarn of 0.35 mm is 1.59 units; a legible stroke is two yarns
  wide, 0.7 mm, 3.2 units [norm, confirm].
- Curves step with the weave. Circles become polygons; the dots of an
  Arabic pair are drawn as squares turned to diamonds so they weave
  as two equal clean shapes (see dots, below).
- Use the heavier optical size, with open counters and wider spaces.

## Embroidery (38 mm badge)

- A satin stitch needs about 1 mm width [norm, confirm]. At 38 mm,
  1 unit is 0.38 mm, so the finest stroke is 2.6 units, and any
  stroke under that is thickened or dropped.
- Use the heavier optical size, not an ink trap: thread has no
  trapping, and a heavier form with open counters beats a scaled
  copy. Ask for a stitch-out before the order.

## Metal: steel punch 60 mm, brass 1.4 m

- Steel punch: the master is used. The die maker's minimum line
  governs; at 60 mm, 1 unit is 0.6 mm, so a 1.2-unit line is 0.72 mm.
- Brass wall at 1.4 m: the master, cut as one colour. A cut line is
  at least the thickness of the sheet [norm, confirm], so a 3 mm sheet
  needs a line of 3 mm, or 0.21 units at 1.4 m (1 unit is 14 mm). The
  limit is the reading, not the cut: see [scale](marks-that-scale.md).

## Arabic dots

Dots carry words. Without them خيط reads as حيط, so the pair must
survive every maker [S35][judgment].

- Size: 1.1 to 1.3 of the stem width. With a stem of 5 units, a dot
  is 5.5 to 6.5 units. On the foil master, 6 units is 1.68 mm. A
  "very fine" circle of 1 unit is 0.28 mm: below the foil minimum.
- Shape: a pair, equal, set on one axis. Squares turned to diamonds
  suit weave and metal; a soft rounded dot suits foil and emboss.
  Write the choice and the reason.
- Gap between the two dots at least 2 units (0.56 mm on foil), so
  the pair does not merge.
- Distance from the stem at least the dot's own width.

## Open counters

Counters are tested closed first. A foil counter smaller than the
maker's gap fills; widen it to the gap plus 15 per cent. The same rule
holds for the Arabic ي and ه and the Latin e and a.

## The dotless reading test

Render the mark with its dots removed, at the smallest size of each
use (24 px, 28 mm, 18 mm), and write what is read. If the dotless
form reads as a different word, the dots are decision elements:
they get the dot rules above and a second optical size with dots at
1.4 times the stem (the 24 px icon: 1.4 x 5 units x 0.24 px a unit
is 1.7 px; lift to 2 px at least).

## One-bit thermal print (9 mm, 203 dpi)

203 dpi is a dot of 25.4 / 203 = 0.125 mm. Nine millimetres is 72
dots. The head prints black or nothing.

1. Redraw the mark as a 1-bit bitmap at exactly 72 dots wide, derived
   from the vector, never traced and never dithered.
2. Hold a gap of at least 0.3 mm, which is 2.4 dots: draw it 3 dots
   (0.375 mm). Strokes at least 3 dots. Counters at least 4 dots.
3. Test print on the carrier's paper if possible; heads spread black
   into gaps.
4. State the 1-bit file as a separate file of the set.

## Decision test rows

- Foil at 28 mm, dots open, against the maker's strike-out.
- Emboss at 18 mm, the thickened optical size against the master.
- Dotless reading at 24 px, the dots at 2 px or more.

## Failure modes

- A hairline kept because it looks refined.
- Numbers quoted to the client as the maker's when no proof exists.
- A dithered or traced 1-bit mark.
- Dots drawn finer than the maker's line.

## Choosing

- Hot foil, blind emboss, woven label, embroidery, metal punch and
  thermal print each have a floor set by the maker; the table above
  gives a start. Ask the maker for the figure and record it
  [judgment]; the maker's number governs.
- One master drawn for the finest process: fits a client with several
  makers. Separate cuts per process: fits a client whose uses range
  from foil to billboard. Near alternative, scale one master: why not,
  a hairline that survives print fails in foil.
- Ink traps and open counters: fit small print and embroidery cuts
  [S15205]; not the screen master.

## What the sources add, read 14 Dec 2026

- An ink trap is negative space cut where strokes join, for ink that
  pools; it is still found in cuts made for small sizes [S15205].
- Monolinear lettering keeps one thickness at joins [S15204]: the
  safest base for embroidery and metal.
- Apple and Material give the same advice for icons: avoid thin lines
  and sharp corners [S15206][S15200].

## More traps

- A one-colour version tested in black on white only; test it as the
  maker will run it (foil on dark, thread on cloth).
- A dotless reading test skipped: a missing dot is another word.
