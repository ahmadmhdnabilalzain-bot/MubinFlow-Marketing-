# Playbook: build a look

## Trigger

A film needs a look (tone and colour mood) tied to a brand, or a
client's existing look must be continued.

## Inputs

`brand-guidelines` (palette as numbers), `creative-brief`,
`video-brief`, the client's reference frames, the previous look
version.

## Steps

1. Choose the direction from looks-by-sector, then the brand. Done
   when the direction names white point, contrast, saturation and a
   tone push as numbers.
2. Pick three reference frames: a face, a product or a space, and a
   dark shot. Done when they are stored and named in the pass.
3. Correct them first (grade-a-film steps 4 to 5). A look built on
   uncorrected frames is wrong everywhere.
4. Build the look as a CDL; add one LUT only for what a CDL cannot do
   (cdl-and-lut-discipline). Done when it switches off cleanly.
5. Test on the three frames: skin on the line; product hue inside the
   allowed shift; brand colour within 10 degrees; peaks and floor
   inside limits.
6. Test against the re-encode (platform-re-encoding): is the look
   still visible at 3 per cent differences? If not, strengthen it.
7. Version it: `look-v1`, with the date and the reason.

## A film-stock look with limits

A "35 mm" look is four layered moves, each with a ceiling. Build them
in this order, after the correction, as its own switchable step.

1. Print tone: a gentle S-curve. Toe lift no more than 10 per cent of
   range, a shoulder that starts near 80 and holds the ceiling at 94
   or below, saturation about 90 to 95 per cent in the highlights
   [judgment]. Cool shadows (about 5 to 8 mired) and warm mids are a
   CDL tint plus one LUT at most (cdl-and-lut-discipline), set below
   25 per cent for the cool and between 35 and 65 for the warm.
2. Halation: take highlights above 90 per cent, blur with a radius of
   about 0.5 to 1 per cent of frame height, tint warm red-orange, and
   add back at 10 to 25 per cent strength [judgment]. It belongs to
   lights, windows and flames. Window it off the product and off skin
   (red glow on a gold cap shifts its hue). Check clipped share after.
3. Grain: 1 to 2 per cent standard deviation on a flat mid-grey,
   luma-led, with a grain size of at least 2 pixels at delivery size
   so it is not smoothed away. Chroma grain does not survive 4:2:0
   re-encoding; keep it near zero. A coarse "visible 35 mm" grain
   becomes blocks in a social encode.
4. Test the look on the re-encoded file at the target bitrate
   (platform-re-encoding): if grain or halation vanishes, strengthen
   once within the limits; if blocks appear, reduce. Write the test
   result as numbers.

Refuse a look that needs strength beyond these limits and say what it
would do to skin and product.

## Decision points

- The brand's palette cannot be shown without moving skin: the
  palette goes to graphics and backgrounds, not to a skin-wide push.
- A trend look is requested: say what it does to skin and the
  product; offer a milder version; escalate to the Creative Director
  if it still moves them.
- Seasons: Ramadan evenings or National Day may move the accent; the
  base look stays and is versioned.
- Continuing a series: do not edit the look silently; new version.
  New footage from a changed model or camera will not meet an old
  LUT the same way. Grade the three stored reference frames and the
  new shots to the same readings, not the same numbers; keep the old
  LUT only if the references still read within the strict table,
  else make `look-v2` from the readings and say what moved.

## Quality gate

Look is numbers; skin and product guards pass; three reference frames
stored; version and reason recorded.

## Output

The `look` section of the `grade-pass`, with the CDL or LUT
references.

## Failure modes

- Look first, correction after.
- Palette-as-filter: every shot tinted in the brand colour.
- A look that needs a particular screen to be seen.

## Effort

45 minutes for a new look; 10 for a continued one.

## Choosing

Pick the carrier of the look from the brief, not from habit.

- A look that is a tint, a contrast and a saturation move, for one
  film: CDL only (slope, offset, power, saturation). Not a LUT: a LUT
  hides what moved and cannot be switched part by part.
- A look that needs hue-against-hue shifts, a film print curve or the
  same result on three tools: one LUT after the CDL, 33 points
  (cdl-and-lut-discipline.md). Not 65 points: it is slower and shows no
  gain for a graded look in 8-bit delivery [judgment].
- A series of films with one brand: a stored look version with three
  reference frames, graded to readings. Not the same LUT on new footage
  from a new model or camera: it will not land the same way.
- A film-stock look: the four-move stack above, each at its ceiling.
  Not a "35 mm" preset at 100 per cent: halation on product and skin.
- A brand with a strict colour (a fixed brand gold, a clinic's cool
  white): look strength under 100 per cent and a window off the brand
  colour. Not a global push.
- A client who says "make it pop": raise contrast and mid saturation
  inside the limits and show the numbers. Not a global saturation
  raise: reds clip first and bleed in 4:2:0.

Traps: a look that cannot be seen after the platform re-encode;
a look built before the correction; a look tested on one screen;
a look strength that is not written as a number.

Reopen if: the delivery space changes, the camera or model changes, or
the brand guide changes its palette.
