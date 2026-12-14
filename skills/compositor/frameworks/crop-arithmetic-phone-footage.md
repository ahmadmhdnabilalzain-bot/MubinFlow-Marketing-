# Framework: crop arithmetic for phone footage

Verified: 2026-12-11

## When to use

Phone clips for a Reel, Short or TikTok at 1080 x 1920 (9:16): a
stabiliser crop, a reframe to drop something at the edge, a landscape
clip made vertical, a 720 x 1280 clip among 1080 ones. The bench
refuses enlargement, so every crop must be paid for in pixels you
already have. Do the arithmetic before any promise.

## The two numbers

- Zoom factor of a crop that keeps the aspect: z = 1 / (1 - w), where
  w is the share of the width removed (both sides together). A crop of
  5 per cent each side removes w = 0.10, so z = 1.111.
- Total scale to the output: s = output width / (source width x
  (1 - w)). The pack's limit: s of 1.5 or less survives; above it the
  tools invent detail ([enlargement](
  enlargement-and-added-frames.md)). A native 1080-wide clip has s = 1
  before any crop, so it can lose up to w = 1 - 1/1.5 = 0.333 of its
  width; a 720-wide clip has s = 1.5 already and can lose none.

## Table (output 1080 x 1920, aspect kept)

| Source clip | Crop w | z | Total s | Verdict |
|-------------|--------|---|---------|---------|
| 1080 x 1920 | 0 | 1.00 | 1.00 | native |
| 1080 x 1920 | 0.06 (cup, one side) | 1.06 | 1.06 | fine |
| 1080 x 1920 | 0.10 (stabiliser) | 1.11 | 1.11 | fine |
| 1080 x 1920 | 0.25 | 1.33 | 1.33 | soft, within 1.5 |
| 720 x 1280 | 0 | 1.00 | 1.50 | at the limit |
| 720 x 1280 | 0.05 | 1.05 | 1.58 | past: invents detail |
| 720 x 1280 | 0.10 | 1.11 | 1.67 | past |

A 720 x 1280 clip therefore becomes a short cutaway (2 to 3 seconds,
or held to the wide 1.5 only with no crop), or it is dropped; a paid
enlargement is not bought for a phone clip inside a small budget.

## Stabiliser crop, sized from the shake

1. Measure the largest drift of the frame after smoothing, in source
   pixels, d (a still held for 1 second, tracked).
2. Each side loses d pixels: w = 2d / source width.
3. Example: 720 wide, d = 20 px: w = 40 / 720 = 0.056, z = 1.059,
   total s = 1.5 x 1.059 = 1.59. Past the limit: do not stabilise;
   cut it short.
4. Example: 1080 wide, d = 30 px: w = 60 / 1080 = 0.056, z = 1.059,
   s = 1.06. Fine; the bench stabiliser does it in about 15 minutes
   ([S7]).

## Landscape to vertical

Cut a 9:16 window from a landscape clip: width = height x 9 / 16.
- 3840 x 2160: window 1215 x 2160, scaled down by 1080 / 1215 =
  0.889: sharp.
- 1920 x 1080: window 608 x 1080, scaled up by 1920 / 1080 = 1.78:
  past the limit. A 16:9 clip of 1080 lines is not a vertical clip;
  ask for a vertical take.
- 2048 x 858 scope: window 483 x 858 (858 x 9 / 16), scaled up by
  1920 / 858 = 2.24: not a crop; it needs its own composition.

## Reframe to drop an edge object

An object at the edge for n frames (a rival cup for 8 frames):
1. Cut the frames, or crop. A crop that clears it needs w, as share of
   width, equal to the object's depth into the frame, one side only:
   z = 1 / (1 - w). Object 5 per cent deep: z = 1.053. Add a
   safety margin: use 6 to 8 per cent, z = 1.064 to 1.087.
2. Keep the crop over the whole shot, not only the 8 frames, or the
   picture jumps.
3. Ask the Film Editor first to trim the 8 frames; a trim moves a cut
   and is theirs to make.
4. Never remove the object by paint on a short clip if a crop clears
   it.

## Choosing

Pick the fix by the total scale s, in this order:
- s up to 1.5 with a crop under w = 0.333 on a 1080 clip: crop or
  bench stabiliser; cheapest, no model.
- s over 1.5 on a clip that matters: ask for a new take, or a paid
  enlargement only if the budget has an asset for it (see
  [enlargement](enlargement-and-added-frames.md)).
- s over 1.5 on a 2 to 3 second cutaway: keep it short, uncropped.
- An object at one edge: trim frames first (Film Editor), crop second,
  paint last; paint on a short clip is the worst of the three.
Near alternative: stabilise by warp with no crop; the tools then
invent edge pixels, so it does not fit a clip with text near the edge.

## Hand-off numbers

Write in the pass: source size, crop w, z, total s, and the verdict.
After a preview encode ([phone and encode](
phone-and-encode-test.md)) check the cropped area at 100 per cent.

## Failure modes

- Stabilising a 720-wide clip by 6 per cent and calling it fine.
- Making a vertical cut by cropping a 1080-line landscape clip.
- Cropping only the frames with the problem.
