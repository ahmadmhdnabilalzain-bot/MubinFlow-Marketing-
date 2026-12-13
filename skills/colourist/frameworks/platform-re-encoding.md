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
