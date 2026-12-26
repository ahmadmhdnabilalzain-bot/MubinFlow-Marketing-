# Platform re-encoding

Read before you finish a grade and before you choose the delivery
tags. Every platform re-encodes what you upload; the grade is judged
on what is left.

## What the platform tells us

- YouTube recommends BT.709 for SDR uploads and assumes BT.709 values
  where a tag is missing or unknown; it converts spaces it does not
  support and may convert wide colour without an HDR transfer to
  BT.709 [S3].
- YouTube's recommended SDR bitrates run from 8 Mbps at 1080p 30 to
  16 Mbps at 1440p [S3]. Instagram and TikTok publish their own
  specifications; take them from the platform-specs pack, not from
  memory.
- HDR uploads need HDR metadata; a viewer on a non-HDR device sees
  SDR [S4].

YouTube says it converts full colour range to limited [S3]. How
Instagram, TikTok and LinkedIn treat tags and range is not confirmed
here [unverified]: with them, test on the real path before claiming.

## A shift after upload: read the symptom

Probe the tags, then measure the data (tools.md), then compare:

- Blacks crushed, highlights hard, contrast up: full-range data read
  as limited (range flag missing or ignored). Convert to limited and
  tag it.
- Blacks grey, picture flat: limited-range data read as full, or the
  range squeezed twice by two tools. The floor then sits near 11 per
  cent instead of 2 to 5. Export once, from the right range.
- Reds and greens off, skin shifted: a matrix or primaries mismatch
  (BT.601 against BT.709) [S3]. Tag all three as BT.709.
- Lighter on one player only: a transfer or gamma reading that player
  makes of an unspecified tag [unverified]. Tag it, retest.
- Only fine grain or gradients changed: the encode, not the tags.
Fix the file, never the grade, until all four checks agree.

## What re-encoding does to a grade [judgment]

- Fine grain and noise are smoothed; keep grain strong enough to
  survive (1 to 2 per cent) or do not rely on it.
- Dark gradients band; the darkest shadows turn blocky.
- Saturated red and orange edges soften in 4:2:0 chroma; thin coloured
  text and small red logos bleed.
- Flat, low-contrast looks lose their subtlety; the platform may
  apply its own enhancement, which is not guaranteed [unverified].
- Colour shifts if the tags are wrong or absent.

## Deliver for it

1. Tag SDR files BT.709 for primaries, transfer and matrix, limited
   range [S3]. Verify with a probe tool (tools.md). Done when the
   probe's output names all three.
2. Keep peaks at 94 per cent or below; keep the floor at 2 to 5 per
   cent so blacks are not crushed into blocks [judgment][S2].
3. Make the look bold enough to survive: a look that needs a
   difference of 3 per cent in saturation to be seen will vanish.
4. Test on the real path: upload the file privately (the pipeline's
   private test does this; you never publish) and compare the stored result
   with the master by frame. Without the test, say the pass is unproved on the
   platform.
5. Keep the master graded once. Per-platform versions change the
   export (size, bitrate), not the grade, unless a platform's safe
   area crops a key colour.

## Per-destination checks

- Reels, TikTok, Shorts: bright, high-contrast phones outdoors;
  keep skin legible in sun glare; test at full brightness.
- Landing page hero: browsers may colour-manage differently; export
  tagged BT.709 and check in two browsers.
- Paid placements: platform-specs lists ceilings; do not exceed
  them.

## Failure modes

- Grading for the master on a dark reference screen and delivering to
  daylight phones.
- Delivering untagged because the platform "will cope".
- A per-platform regrade that leaves the same shot with two looks in
  the archive.

## YouTube's upload settings, read 2026-12-14 [S13001]

From YouTube's own page, "recommended upload encoding settings":

- MP4, no edit lists (the page warns the video may not process
  correctly), moov atom at the front (fast start).
- H.264, progressive, High Profile, 2 consecutive B-frames, closed GOP
  of half the frame rate, CABAC, 4:2:0, variable bitrate with no limit
  required.
- Frame rate: upload at the rate it was recorded; deinterlace first.
- SDR bitrates at standard frame rate (24, 25, 30): 1080p 8 Mbps,
  1440p 16, 2160p 35 to 45, 720p 5. High frame rate (48, 50, 60):
  1080p 12, 1440p 24, 2160p 53 to 68.
- HDR bitrates at standard frame rate: 1080p 10, 1440p 20, 2160p 44 to
  56; 480p and 360p HDR are not supported.
- Colour: BT.709 for SDR. A missing transfer is read as BT.709; a
  missing matrix or primaries are read as BT.709; a mix of BT.601 and
  BT.709 is made consistent by the matrix overriding the primaries.
  Unsupported spaces are converted to BT.709 by mapping pixel values.
  BT.2020 without a supported HDR transfer is converted to BT.709 at
  8-bit; full range is converted to limited. The page does not
  recommend an RGB matrix: it is set to unspecified, then inferred from
  the primaries, and an sRGB transfer becomes BT.709.

What it means for the grade:

- Untagged files do not fail on YouTube; they are guessed as BT.709.
  That hides a wrong tag until a player that guesses differently
  shows it. Tag anyway.
- A wide-gamut grade with no HDR transfer is squeezed to 8-bit
  BT.709 by the platform, not by you: you lose the choice of how.
  Do the gamut map yourself (hdr-and-wide-gamut.md) and upload BT.709.
- Starting point: aim at the recommended bitrate for the size, then
  test at that bitrate, because the platform re-encodes it anyway.

## Choosing

- Delivery is a YouTube long film or a hero film: upload at the
  published settings, BT.709 tagged, limited range. Not a full-range
  file "for quality": the platform converts it and you did not choose
  how.
- Delivery is a phone short (Reels, TikTok, Shorts): the same BT.709
  master; test on the real path, because only YouTube's tag handling
  is confirmed here [S13001] and the others are not read.
- A wide-gamut or HDR master: a separate HDR upload, with metadata
  and the settings page for HDR (deliver-hdr-or-not.md). Not one file
  for both: an HDR master tagged for SDR delivery looks flat.
- A look made of fine grain or a very low-contrast grade: raise it
  until it shows at the recommended bitrate. Not the master's look:
  it is what the platform leaves.

Our films stop at 1080p (5ay), whatever a platform allows.

Traps: grading on the master and judging only the 720p stored copy;
trusting a platform to keep a tag the page does not mention; reading
the recommended bitrate as the one the platform keeps (it is the one
it asks for).

Reopen if: YouTube's page changes (read the date on this file against
the page), or a platform other than YouTube is confirmed to differ.
