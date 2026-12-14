# Print size from pixels

Verified: 2026-12-14

Read this when a generated or supplied picture must reach a print
size, or when someone confuses a print size with a 4K tier.

## The arithmetic

- Pixels per inch = pixels on an edge divided by the inches on the
  same edge. Always divide pixels by inches, never the reverse.
- Paper sizes are ISO 216: A3 is 297 x 420 mm, which is 11.7 x 16.5
  in; A4 is 8.3 x 11.7 in. (1 in = 25.4 mm.)
- Target at 300 ppi for A3: 11.7 x 300 = 3,510 and 16.5 x 300 =
  4,950 with the rounded inches; from millimetres it is 3,508 x
  4,961 px. Use either, say which.
- Worked sums at 300 ppi, pixels = inches x 300 (rounded):
  - A4, 210 x 297 mm: 8.27 x 11.69 in, so 2,480 x 3,508 px
    (about 8.7 million pixels).
  - A3, 297 x 420 mm: 11.69 x 16.54 in, so 3,508 x 4,961 px.
  - A5, 148 x 210 mm: 5.83 x 8.27 in, so 1,748 x 2,480 px.
  - Check one: a 3,000 px edge on A4's long side gives 3,000 /
    11.69 = about 257 ppi, near 300, so no enlargement is needed
    for a brochure page; the 4K tier is not needed either.
  - A4 at 150 ppi (poster read from afar) is 1,240 x 1,754 px.
- Worked line for a 900 px long edge on A3: 900 / 16.5 = about 55
  ppi. Needed 4,950 / 900 = 5.5 times the length of each edge, about
  30 times the pixels. The picture is far too small to print
  honestly; say so before any tool is run.
- Viewing distance changes the need: a poster read from two metres
  is acceptable near 150 ppi; a hand-held print wants 300 [judgment].

## Expanding a canvas: per-side pixels

- Sum first. Added width = height x (ratio wide / ratio high) minus
  current width; split it between left and right, or put it all on
  one side when the subject sits on the other.
- 9:16 from 4:5 (1,080 x 1,350), keeping width: height 1,920, so 570
  px added, 285 top and 285 bottom.
- 21:9 from 4:5 (1,080 x 1,350), keeping height: width 3,150, so
  2,070 px added, 1,035 per side. About two thirds of the result is
  new.
- Side limit: the outpaint route takes 2,048 px per side as the limit
  stated in the round 21 notes; re-read the maker's page before
  quoting it. 1,035 per side is inside it; a wider move is made in
  steps, and each step is checked.
- Expand when the new area is plain (sky, floor, wall, blur) and
  the subject stays where it is. Regenerate when the new area must
  hold a subject, a label, hands, a face, a date or a place, or when
  the added share passes about half the result [judgment]. Do not
  flip or stretch to avoid the choice.
- Keep the original and write the expansion log
  (files-and-retention.md); check the seam at 100 per cent.

## What to do

1. State the source size, the target size and the factor before
   choosing a route.
2. A factor above 2 needs a test on a crop first; above 4, tell the
   client the result is an enlargement, not a restored picture.
3. Routes: ByteDance upscale on Higgsfield, or the fal.ai upscale
   routes; Topaz is dropped (LEDGER 4do). Creativity low, face
   enhancement off unless a blind model viewer checks the faces.
4. A print size is not a video tier. 3,508 x 4,961 px is a still for
   paper; do not call it "4K", and do not raise a video tier for it
   (LEDGER 4dc). Pick the lowest tier that reaches the delivery
   size.
5. Blur and missed focus cannot be repaired by upscaling; ask for
   the original file first.

## Choosing

- Print or screen: a screen deliverable needs no print arithmetic;
  quote the ratio and the pixel size the platform wants.
- Generate large or enlarge after: ask for the largest tier that the
  chosen model offers and the budget allows (2K or 4K), then check
  pixels per inch against the use; an upscale of a small file adds no
  detail, so a hero print is re-made, not stretched.
- Viewing distance rule: 300 ppi for a brochure held in the hand,
  about 150 ppi for a poster read from two metres, lower only for
  large-format hoardings and only after the printer confirms [judgment].
- Not suited: promising a print size from a model's tier name; the 4K
  tier is a pixel area, not a print size, and the printer's proof
  decides.

## Traps

- A tier name is not a size: 1k, 2k and 4k set the long side by
  ratio [S17444].
- Ads Studio output is fixed at 2k; it will not print large [S17445].
- An upscale adds pixels, not detail; check a 100 percent crop.
