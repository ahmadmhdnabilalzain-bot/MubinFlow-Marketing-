# Print size from pixels

Verified: 2026-12-11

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

## What to do

1. State the source size, the target size and the factor before
   choosing a route.
2. A factor above 2 needs a test on a crop first; above 4, tell the
   client the result is an enlargement, not a restored picture.
3. Routes: ByteDance upscale on Higgsfield, or the fal.ai upscale
   routes; Topaz is dropped (LEDGER 4do). Creativity low, face
   enhancement off unless a person checks the faces.
4. A print size is not a video tier. 3,508 x 4,961 px is a still for
   paper; do not call it "4K", and do not raise a video tier for it
   (LEDGER 4dc). Pick the lowest tier that reaches the delivery
   size.
5. Blur and missed focus cannot be repaired by upscaling; ask for
   the original file first.
