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

1. Collect the brand's colours as hex or RGB, its tone words (warm,
   clinical, premium, playful) and three reference images. Done when
   you hold at least one primary colour and two tone words.
2. Translate tone words into moves, each a number:
   - warm and inviting: white balance +200 to +400 K, shadows toward
     warm, saturation +5 to +10 per cent;
   - clean and clinical: neutral white balance, contrast +5, saturation
     -5 to 0, blacks lifted 2 to 3 per cent so they stay soft;
   - premium and quiet: contrast +10 to +15 with a gentle roll-off
     in the highlights, saturation -10 per cent, a single accent colour;
   - energetic: saturation +10 to +15, contrast +10, a warmer
     highlight. [judgment]
3. Tie the look to one brand hue: push or protect that hue only. For
   example, keep the brand blue true on products, uniforms and vehicles
   by a secondary on that hue, without changing skin. The brand colour
   belongs in titles and graphics exactly; footage only echoes it.
4. Check the look on skin, on the product, on neutrals and on the
   darkest shot. If skin drifts more than 10 degrees from the skin
   line, reduce the look.
5. Save it by name and record every number in the grade notes. Done
   when another editor could rebuild it from the notes.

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

## Taste checks that need a person

The agent applies and records the numbers. A person looks at: skin on
a phone screen in daylight, the whole video as a flip against the
reference frames, and the grade on an uncalibrated laptop. Mark
`person to confirm`. A reference display and viewing room are defined in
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
