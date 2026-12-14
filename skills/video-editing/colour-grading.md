# Colour grading

Read when building a look from a brand, keeping it across a series, or
deciding not to grade. Grade only footage that is already corrected
(colour-correction.md). Inputs: frames, scopes, the brand colours as
numbers, technical data ([inputs.md](inputs.md)). Output: grade notes.
Numbers are starting points. [judgment]

## When not to grade

Leave the corrected picture alone, or grade only lightly, when:
- the video shows a product whose real colour matters (food, fabric,
  cosmetics, paint, skin results): a graded colour is a claim;
- the video is a before-and-after, a medical or clinical result or a
  documentary of a real place;
- footage came from several sources and matching is not yet within
  the tolerances in colour-correction.md;
- the platform re-encodes heavily and a subtle look will vanish.
Write `no look applied: <reason>` in the notes. Done when the reason
names one of the four.

## Build a look from brand identity

The procedure (palette to numbers, guards for skin and product) is in
[colour-theory.md](colour-theory.md). Done when the grade notes hold the
look as numbers and the skin and product checks there pass.

## Keeping a look across a series

- Build a look on three frames: a face, a product or space, and a
  dark shot. Store them as reference frames in the project and in the
  client's brand file (media-management.md).
- Each episode: correct first, apply the stored look, compare against
  the reference frames side by side. Tolerance: average luma within
  3 per cent, white balance within 150 K, saturation within 5 per cent.
  [judgment]
- Change the look only by version: `v1`, `v2`, with the date and the
  reason; never silently adjust it mid-series.
- Seasonal changes (Ramadan, National Day) move the accent, not the
  base look.
- Reuse the same output transform and tags for the whole series, so a
  viewer sees the same colour on every platform.

## Taste checks by blind viewers

The agent applies and records the numbers. A blind model viewer looks at: skin
on a phone screen in daylight, the whole video as a flip against the
reference frames, and the grade on an uncalibrated laptop. Mark
`viewer-or-check`. A reference display and viewing room are defined in
ITU-R BT.1886 and BT.2035; an office laptop is not one. [S15][S18]

## HDR and wide-colour sources

- Do not grade HDR footage for an SDR destination by eye alone:
  convert with a tone map, then grade in SDR; the HDR master keeps its
  own grade. [S14]
- A look built in wide colour (BT.2020) must be mapped to BT.709 for
  SDR destinations and checked for clipped saturation in reds and
  deep blues. [S13][S12]

## Failure modes

- Teal-and-orange by default: it shifts skin; use it only when the
  brand calls for it and skin stays on the line.
- A heavy look on product shots: customers complain the item differs.
- Different looks per platform for the same brand: viewers see two
  brands; only the tags and the range change.
- A look applied before matching: the differences between shots grow.
- Banding in gradients after a strong grade and compression: lower the
  contrast curve or add grain of 1 to 2 per cent. [judgment]

## Choosing

Craft practice [judgment]; confirm against the brief.

- A brand with a documented palette: build the look from the palette's
  hue and saturation limits; do not import a "film look" LUT.
- A series: one look defined once, applied as a node or LUT, then only
  exposure and white balance per shot.
- A single hero film: a bespoke grade after the cut is locked; grading
  before picture lock wastes passes.
- A social cut with many sources: correct and match first; a strong look
  hides mismatches only until the first cut between them.
- When in doubt, grade less: the viewer notices a cast sooner than a
  subtle look, and platform recompression flattens fine work.
