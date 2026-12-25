# Worked example: Mawj Air, vendors for a route film (fictional)

> Advice only: not a service we sell.
> We use no outside vendor and make no 2K cinema package (5ay).
> Kept as a worked example of money and package checks.

Piece: 60-second film, 60 shots, 38 need compositing: 6 hero, 16 mid,
16 background. Deliveries: scope cinema (2048 x 858), 16:9 web at the
network's size, a 9:16 cut. Six weeks. Signed effects estimate USD
140,000. Quotes: V-1 hero 6 shots 72,000; V-2 mid 16 shots 40,000;
V-3 background 16 shots 22,000.

## The money

72,000 + 40,000 + 22,000 = 134,000: inside 140,000 by 6,000 (4.3 per
cent). Per shot: 12,000 hero, 2,500 mid, 1,375 background. Background
at 1,375 is 55 per cent of mid at 2,500: over half, so V-3 is asked to
re-price. Ladder first: 4 mid shots fall to a crop (4 x 2,500 =
10,000) and 5 background shots to no work (5 x 1,375 = 6,875): quotes
fall to 117,125, reserve 22,875. In micros, the estimate is
140000000000.

## The package

All three vendors sign the package: ACEScg, half-float EXR, alpha per
layer, 24 fps, 4-digit padding, `mawj_<shot>_<task>_v<nnn>.####.exr`.
V-2 works in sRGB 8-bit: re-priced to the package or refused.

## The matrix

- Scope cinema master 2048 x 858: V-1, in quote.
- 9:16 at 1080 x 1920: own composition, V-2, extra row, hours 20 to 30.
  A 483 px window from 2048 x 858 is enlarged 2.24 times: not a crop.
- 16:9 web at the network's size: re-composition from the main.

## The rhythm

Week 0: one hero shot (V-1) and one mid shot (V-2) through the path.
Weekly dailies, integrity check first. A third return stops the line.
Week 6 is spare.
