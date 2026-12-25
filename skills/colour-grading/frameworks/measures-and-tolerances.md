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

## The unit: per cent of range

Every "per cent of range" in this pack is read on a legal-range
waveform: 0 per cent is 8-bit code 16, 100 per cent is code 235
[judgment]. Then a floor of 2 to 5 per cent is codes 20 to 27, a peak
of 94 per cent is code 222, and the clipped line of 98 per cent is
code 231. EBU R 103's preferred range of 5 to 246 is -5 to +105 per
cent on this scale [S2]. A tool that reports 0 to 255 (the ffmpeg
`signalstats` values are on that scale [S8]) is converted with
(code - 16) / 219. The edit suite's own normalisation, and so its
0.42 and 0.93 defaults below, is not confirmed: read one known frame
(a grey ramp) and convert before trusting a suite figure [unverified].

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

## Colour temperature is not linear

A fixed number of kelvin is a small change in daylight and a large one
under lamps. Work in mired (1,000,000 divided by kelvin): 150 K is
about 5 mired at 5,600 K and about 14 mired at 3,200 K. Write the
strict balance figure as 5 mired and the looser one as 12 mired; the
kelvin figures below are those at daylight [judgment]. On an 8-bit
display-referred file a "kelvin" control is a gain ratio between
channels, not a physical white point: judge it on a neutral.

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

## A motivated change of light

Interior lamps cutting to daylight is a story fact, not a mismatch.
Keep its direction and show about half of it, never more than 60
mired (from 6,000 K, a room near 4,400 K) [judgment]. Both faces stay
inside their bands and on their line. Write the number and the reason
in the pass.

## Flicker, banding, noise

- Flag flicker above 1.5 per cent frame-to-frame deviation of mean
  luma.
- Grain added for dither: 1 to 2 per cent, the standard deviation of
  luma on a flat mid-grey patch, in per cent of range [judgment].
- Shadow lift: at most 10 to 15 per cent of range.
- A look strength below 100 per cent is written as a number.

## Delivery

- SDR tags: BT.709 primaries, transfer and matrix [S3].
- Bitrates: from the platform's pages (platform-specs); YouTube's
  recommended SDR figures start at 8 Mbps for 1080p [S3].
- HDR: only with metadata and an HDR master [S4].

## Master against the stored copy

Grade and measure on the master. After a private upload, measure the
stored copy once and write the drift per figure; the first film of a
client sets the allowance for the series. A face more than 3 points of
level or 5 degrees of angle off its master reading is the platform's
encode, not the grade: note it for the edit [judgment].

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

## The broadcast tolerance table, read 2026-12-14 [S13002]

From EBU R 103, Table 1 (code values per bit depth):

| Bit depth | Nominal | Preferred min and max | Total signal range |
|-----------|---------|-----------------------|--------------------|
| 8-bit | 16 to 235 | 5 to 246 | 1 to 254 |
| 10-bit | 64 to 940 | 20 to 984 | 4 to 1019 |
| 12-bit | 256 to 3760 | 80 to 3936 | 16 to 4079 |

- Signals must not exceed the total range; excursions beyond it may
  clip. A reading outside the preferred range is a gamut error.
- A measuring device should flag "out of gamut" only after the error
  exceeds 1 per cent of the image, with the active picture only.
- The recommended measurement filters: horizontal 1/16, 2/16, 3/16,
  4/16, 3/16, 2/16, 1/16 and vertical 1/4, 1/2, 1/4, so a single
  transient or noise speck does not trip the flag.
- The document cautions that gamut "legalisers" can add artefacts more
  disturbing than the errors: do not legalise before all processing is
  done; fix at the grade, check at the end.

Starting points from it [judgment]: grade to the nominal range; allow
brief excursions to the preferred; never rely on the total range.

## Choosing a tolerance

- A UAE broadcast or cinema spec in hand: its figures, then R 103 where
  it is silent. Not this pack's starting points: they are defaults.
- Social and web only: this pack's figures (peak 94, floor 2 to 5);
  R 103 is the outer fence. Not R 103 as a target: its preferred range
  is wider than a phone needs.
- A deliberate crush (night, noir): record the crushed share and the
  reason; keep above the preferred minimum so detail is not lost.
- A client who asks for "legal": ask which sheet. Not a generic yes.

Traps: counting a single pixel of overshoot as a fault when R 103 sets
1 per cent; legalising first and grading after; reading an 8-bit scale
on a 10-bit scope (reading-scopes.md).

Reopen if: R 103 is revised (the document says it will be updated) or
a channel gives its own sheet.
