# Measures and tolerances

Read when you need a number. Every figure is a starting point
[judgment] unless a source tag says otherwise. Where a project or
brand needs a stricter figure, the brand wins and the pass says so.

## What the edit suite measures

The suite's look measure gives, per shot: luma percentiles, clipped and
crushed shares, colour balance (warm, cool or neutral from a grey-world
reading), saturation, share of skin-coloured pixels, sharpness and
grain. It can also match one shot to another by the mean and spread of
each channel, set exposure to a target, write a grade as ASC CDL and a
look as a `.cube` table. Its FFmpeg-based engine is a draft engine:
its grades are for checking, never delivered as finished.

## Level and range

- Face luma: lighter 55 to 70, medium 40 to 60, darker 25 to 50
  (per cent of range).
- Peak: at most 94 per cent; floor 2 to 5 per cent.
- Clipped share (>= 98 per cent): at most 1 per cent [S2].
- Crushed share (<= 2 per cent): at most 5 per cent, 12 for night.
- Legal 8-bit range: nominal 16 to 235, preferred 5 to 246, total 1
  to 254 [S2].
- Median target for an auto exposure start: 0.42 of range, with the
  99th percentile no higher than 0.93 (the suite's defaults).

## Within a scene (strict)

- Average luma within 3 per cent of the hero shot.
- White balance within 150 K (a neutral's R, G, B within 3 per cent).
- Saturation within 5 per cent.
- Skin angle within 10 degrees of the line and within 5 degrees of
  the same person in the hero shot.

## Across scenes (looser)

- Luma within 8 per cent, balance within 400 K, saturation within 10
  per cent, unless the brief asks for a change of mood. Each
  difference above these is a decision with a reason in the pass.

## Flicker, banding, noise

- Flag flicker above 1.5 per cent frame-to-frame deviation of mean
  luma.
- Grain added for dither: 1 to 2 per cent.
- Shadow lift: at most 10 to 15 per cent of range.
- A look strength below 100 per cent is written as a number.

## Delivery

- SDR tags: BT.709 primaries, transfer and matrix [S3].
- Bitrates: from the platform's pages (platform-specs); YouTube's
  recommended SDR figures start at 8 Mbps for 1080p [S3].
- HDR: only with metadata and an HDR master [S4].

## How to use the numbers

1. Measure the hero shot, then each other shot of the scene.
2. Compute the differences against the strict table.
3. Move the largest difference first; re-measure.
4. Record before and after for the sheet (prove-consistency).
Done when every row is inside its table or carries a written reason.

## Failure modes

- Treating a starting point as a law: a night scene fails the luma
  rule on purpose.
- Matching by mean colour across scenes and erasing the mood.
