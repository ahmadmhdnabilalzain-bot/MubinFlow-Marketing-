# Minimum line widths: screen density, print and stitch

Verified: 2026-12-13

## When to use it

Use it when a mark or an Arabic wordmark with a fine stroke goes to a
screen, an app icon, a banner or a cap, and someone asks "how thin
can the line be". For the full size ladder and the logo checks, read
[logo and identity](logo-identity.md); the Brand Identity Designer's
`logo-routes` artifact carries the maker-by-maker sums.

## Map

- The rule and the density table, lines 19-60.
- Print and banner, lines 61-78.
- Stitch, lines 79-104.

## The rule: the limit is the device pixel

A line cannot be drawn thinner than one physical pixel. The browser
reports the ratio of physical pixels to CSS pixels for the display
[S99]. So a stroke of w CSS pixels is w x ratio device pixels.

One CSS point is 1/72 inch and one CSS pixel is 1/96 inch [S101], so
1 pt = 1.33 CSS px and 1 pt = 0.353 mm. A 0.4 pt stroke is 0.53 CSS
px, or 0.14 mm.

Two floors, both in device pixels:

1. **Hard floor: 1 device pixel.** Thinner than that is drawn as a
   fainter line, not a thinner one [judgment].
2. **Brand floor: 2 device pixels.** The pack's own favicon rule is
   strokes of at least 2 px [judgment]; the mark must survive
   compression and a dim screen.

| Density | Hard floor (CSS px) | Brand floor (CSS px) |
|---|---|---|
| 1x | 1 | 2 |
| 2x | 0.5 | 1 |
| 3x | 0.33 | 0.67 |

(floor in CSS px = device pixels needed / ratio.) A hairline that
looks right on a 3x phone is a smudge on a 1x office monitor and
vice versa, so the mark ships one cut that holds at the brand floor
on the lowest density the audience uses; a finer cut is a labelled
"large display only" variant.

An app icon is a bitmap at fixed sizes, so density does not apply:
take the smallest size shipped and apply the brand floor to it. The
stroke as a share of the width = 2 / the width in pixels: 12.5 per
cent at 16 px (one eighth, the pack's rule), 3.4 per cent at 58 px.
Done when the finest stroke of the smallest export is at least 2 px.

Worked case (Rimal, fictional): the Arabic wordmark's finest stroke is
1.5 per cent of its width. At 24 px wide the stroke is 0.36 px, below
the hard floor. At 2x the same 24 CSS px mark is 48 device px wide:
0.72 px, still below. The compact mark (no hairline) is used under
about 133 device px wide (2 / 0.015).

## Print and banner

Stroke in millimetres = device pixels x 25.4 / dpi. At the file's
resolution the brand floor is 2 pixels, so a banner built at 100 dpi
needs a stroke of at least 0.51 mm (2 x 25.4 / 100); at 300 dpi,
0.17 mm [judgment: arithmetic, with the 2 px floor as the rule].
Viewing distance sets a second floor: read the stroke at the nearest
real distance on a mock-up at 1:1 or on the proof. Ask the printer
for their minimum line weight for the material and take the larger
of the two. Done when the printer's figure is on file.

Worked case: a 2 m banner printed at 100 dpi has 7,874 pixels across.
A mark 600 mm wide is 2,362 px wide, and a 1.5 per cent stroke is
35 px, far above the floor, so the banner holds the full cut; the
same mark on a 60 mm sleeve at 300 dpi is 709 px and the stroke is
10.6 px, also fine. Hairlines fail on the cap and the icon, not on
the banner.

## Stitch

One print-on-demand embroidery guide gives these limits: detail at
least 0.05 inch (1.3 mm) thick; capital letters at least 0.3 inch
(7.6 mm) and lowercase at least 0.25 inch (6.4 mm) tall [S100].
That is one vendor's rule; embroiderers and machines differ, so take
it as a starting figure [S100][judgment] and ask your supplier for
theirs.

1. Compute the smallest width W of the mark: W = 1.3 / (f / 100),
   where f is the finest stroke as a percentage of the mark's width.
   For f = 1.5 per cent, W = 87 mm. Below 87 mm the Arabic wordmark
   cannot be stitched in the cut with the hairline.
2. A cap front is usually narrower than that. Below W, use the
   heavier cut (the finest stroke at least 1.3 mm at the cap width)
   or drop the hairline detail and keep the shape.
3. Ask for a stitch-out on the real cap before the order and keep a
   photo with the supplier's name and the date.
4. Arabic joins and dots are the usual losses: the dots (two or three)
   fill into one lump below the limit, so check them first.

Worked case: a cap front takes a 60 mm mark. At f = 1.5 per cent
the finest stroke is 0.9 mm, under 1.3 mm. Fix: the heavier cut
with its finest stroke at 2.2 per cent (1.3 / 60 x 100), or a
simplified mark. The banner keeps the original.

## When two documents give different limits

A supplier's spec sheet and the signed brand guideline can give
different minimum sizes for the same mark [judgment].

1. **Name the conflict in one line:** document, clause and figure for
   each ("spec sheet, clause 4, 12 mm; guideline, page 9, 8 mm").
2. The signed brand guideline governs the brand's own mark.
3. A supplier's physical process minimum (printer, stitch) is a floor
   under it, not a rival rule: the mark may never go below it.
4. A template or spec sheet that disagrees with the guideline is
   queried with the desk, not used to refuse.
5. Never refuse on one document's figure and pass on the other's.

Reason: refusing on the wrong authority is a false refusal that costs
the maker a round.

Worked case (invented): a banner spec says the mark must be at least
40 mm wide; the guideline's minimum is 25 mm; the printer's
process floor is 15 mm. Name it: "spec 40 mm, guideline 25 mm."
The guideline governs, the printer's 15 mm sits below it and is met.
A 30 mm mark passes; the spec is queried with the desk.

## Failure modes

- One cut for everything. Detect: the same file on the cap, the icon
  and the banner.
- A figure from a vendor page treated as a law. Detect: no supplier
  figure on file.
- Judging on a 3x phone only. Detect: no 1x render in the review.
- Refusing on the spec's figure while the checklist cites the
  guideline. Detect: two different figures in one review, no
  conflict line.

## What the vendors add, read 14 Dec 2026

- Material's system icons keep a 2 dp stroke and use 1.5 dp only where a
  complex shape cannot fit its curves at 2 [S15246]; the floor is a
  design rule, not a limit of the screen.
- Apple advises against extremely thin line weights and sharp corners in
  app icons because they lose detail and crispness at small sizes
  [S15247].
- The CSS pixel is 1/96 inch and a point 1/72 inch [S101]; the device
  pixel ratio converts [S99]; the embroidery best-practice page gives a
  stitch floor [S100].

## Choosing

- Two-device-pixel brand floor: fits an Arabic wordmark with fine
  joins on any screen. Near alternative, the one-pixel hard floor: why
  not, the line then dims on a low screen and in compression.
- Print floor by process: fits stationery and banners; ask the printer
  for a figure and record it.
- Stitch floor: fits caps and uniforms; use the maker's minimum, not
  the screen's.
- Heavier small master: fits any mark with a detail under the floor;
  thickening beats removing.
- When two documents differ: the brand guideline governs; a supplier's
  process minimum is a floor under it. Record both.

## More traps

- A floor stated in points for a screen.
- A mark proofed at 2x and shipped at 1x.
- A fine stroke saved by a gradient.
