# Framework: safe areas, broadcast and social

Verified: 2026-12-11

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## When to use

Any graphic, product, sign or face that must be seen on a television
channel, a screen in a mall, or a phone with the network's own
overlays. A cut for a UAE satellite channel and a 9:16 cut for social
have different keep-clear areas; this file does both.

## Broadcast: two areas (EBU R 95 [S48])

- Action safe area: 3.5 per cent in from each edge, so 93 per cent of
  the width and height. Everything essential in the action stays
  inside it: the product, the sign, a face.
- Graphics safe area: 5 per cent in from each edge, so 90 per cent.
  All type, logos and legal lines stay inside it.
- The centre of the picture keeps its place; do not shift the frame
  to make room.

The percentages as pixels:

1920 x 1080:
- Action safe (3.5%): 67 px each side, 38 lines top and bottom; the
  area is 1786 x 1004.
- Graphics safe (5%): 96 px each side, 54 lines; area 1728 x 972.

Arithmetic: 1920 x 0.035 = 67.2, so 67; 1080 x 0.035 = 37.8, so 38;
1920 x 0.05 = 96; 1080 x 0.05 = 54. R 95 itself gives 67 pixels for
the 3.5 per cent at the side of a 1920 raster [S48].

Use at hand-off: measure the distance in pixels from the nearest edge
of each graphic and each essential object to the frame edge, on the
first, middle, last and busiest frames; list any that are inside the
limit.

Arabic runs right to left and sits against the right edge: check the
right margin first. A line of Arabic and a line of English each
measured separately.

## Social: the platform's own bands

The numbers are in [platform specs](../../platform-specs/SKILL.md) for
each network; none are repeated here. Measure the product, a sign and
any text against the top and bottom bands in the 1080 x 1920 frame;
record the distance from the band edge in pixels.

## One piece, two cuts

A 16:9 broadcast cut and a 9:16 social cut are two compositions of
the same shots, never a crop of one (see [crop arithmetic](
crop-arithmetic-phone-footage.md)). For each cut, a shot's essential
object is placed again, inside the 90 per cent area on broadcast and
outside the bands on the phone. A product that fits in a 16:9 centre
may need a separate placement for 9:16; that is an extra row and extra
hours in the pass, not a free resize.

## Failure modes

- A sign at the 4 per cent line (outside graphics safe).
- A phone cut that is a centre crop of the broadcast one.
- Measuring only the English line.
