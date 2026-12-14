# FFmpeg colour filters: options, measured effects, traps

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which filter does which grade move: "The filters".
- What each did to a flat patch, in codes: "Measured".
- Apply a LUT and pick an interpolation: "LUTs".
- Convert space or range without a grade: "Conversion".
- Which filter for which brief: "Choosing".

## When to use

Use it when the draft engine, a check or a still needs a grade move
without Resolve: a quick match, a test of a number, a batch of
variants. FFmpeg 6.1.1 ran every line here on 14 Dec 2026. Option names
and ranges are from the filter help of that build and the manual
[S10702]. The engine is a draft engine (`../../tools.md`): its grades
check an edit, they are not the grade of record. Deeper FFmpeg lives in
the `ffmpeg` pack; this file adds only the colour options.

## The filters

- `eq` (gamma, contrast, brightness, saturation): the plain four.
  Works on the picture as it is coded; no pivot to set.
- `colorbalance` (rs gs bs, rm gm bm, rh gh bh, each -1 to 1; `pl`
  preserve lightness): lift, mid and gain tints, one number per
  channel and zone.
- `colorcorrect` (rl bl rh bh, -1 to 1, `saturation` -3 to 3,
  `analyze` manual, average, minmax or median): moves the shadow and
  highlight white points on the blue-red plane; `analyze` finds them.
- `colorlevels` (rimin, rimax, romin, romax per channel): black and
  white points per channel.
- `colortemperature` (temperature in kelvin, `mix`, `pl`): a warm-cool
  move.
- `curves` (`preset`, or `all='0/0 0.5/0.6 1/1'` or per channel): a
  spline through points on a 0 to 1 scale.
- `colorchannelmixer` (rr rg rb ... bb): a 3x3 matrix on RGB.
- `selectivecolor` (reds, yellows ... in CMYK-style steps): a hue
  family move in print terms.
- `huesaturation` (hue -180 to 180, saturation and intensity as
  shifts of -1 to 1, `colors`, `strength`): a shift, not a multiplier.
- `lutrgb` and `lutyuv`: a per-channel formula, for a custom curve.
- `lut3d` and `haldclut`: a LUT file or a Hald image (below).
- `colorspace` and `zscale`: conversion (below).
- Read-outs: `signalstats`, `waveform`, `vectorscope`, `histogram`.

## Measured

A flat 0x808080 patch (mid grey) and a flat 0xC08060 patch (a skin-like
tan) went through each filter and `signalstats` read Y, U and V codes
(8-bit limited range). Untouched, the grey read Y 126 (a full-range 128
lands there after the RGB to YUV step) and the tan read Y 139, U 104,
V 158, SATAVG 38.

| Move | Result on the patch |
|---|---|
| `eq=gamma=1.5` | grey Y 126 to 160 |
| `eq=contrast=1.5` | grey Y 126 to 124 (the pivot sits at mid) |
| `eq=brightness=0.1` | grey Y 126 to 151 (+25 codes) |
| `eq=saturation=2` | tan SATAVG 38 to 76, Y unchanged at 139 |
| `colorbalance=rh=0.3` | grey Y 140, U 120, V 152 |
| `colorbalance=rm=0.3` | grey unchanged at the mid code (see below) |
| `colortemperature=4000` | grey Y 109, U 116, V 140 (warm, darker) |
| `colortemperature=9000` | grey Y 111, U 136, V 124 (cool) |
| `curves=all='0/0 0.5/0.6 1/1'` | grey Y 126 to 147 |
| `curves=preset=strong_contrast` | patch 0x606060 Y 78 |
| `colorlevels=rimin=0.1:...` | patch 0x202020 Y 20 (floor lifted out) |
| `colorcorrect=rl=0.2:bl=-0.2` | dark patch gains SATAVG 55 |
| `huesaturation=hue=30:saturation=0.5` | tan U 97, V 155 (a shift) |

Read: `eq=brightness` is an offset on a 0 to 1 scale, so 0.1 is 25 codes
of 255; do not call it "10%" of exposure. `colortemperature` also
moved luma by 15 to 17 codes at the default `pl` setting, so match
luma after it. On the exact mid patch `colorbalance` midtones did
nothing at 0.3 (its weighting may be zero at exactly 128 in this
build) [unverified]: test a move on a ramp, not one patch.
Ends matter. On a black (code 16) and a white (code 235) patch:
`eq=brightness=0.1` moved black to 41 and white to 255 (past legal);
`eq=gamma=1.3` moved black to 30 and white to 240; `curves=all='0/0
0.5/0.6 1/1'` kept both at 16 and 235 while the mid went 126 to 147.
`eq` acts on the coded values, so it lifts the floor and can push white
out of range. Use `curves` or `colorlevels` when the ends must hold.
Start: test any new number on a gradient and read the waveform.

## LUTs

`lut3d=file=look.cube:interp=tetrahedral` (default `tetrahedral`; also
`nearest`, `trilinear`, `pyramid`, `prism`) [S10702]. Run here on a
17-point cube, the pixel C08060 came out 220, 126, 77 for tetrahedral,
trilinear, pyramid and prism and 219, 126, 77 for `nearest`: on a
smooth grade the modes agree within a code; `nearest` is for checking a
cube's grid, not for delivery.
Rules: the filter reads the cube's input as the RGB it is given, so
put it after the conversion the LUT was made for; and a cube that holds
both a 1D shaper and a 3D table (`resolve_cube` with a shaper) is not
a clean input for it, so bake a plain `iridas_cube` for FFmpeg
(`ocio-tools-and-lut-baking.md`). Check any cube first with
`../../scripts/lut-check.mjs`.
Trap: `lut3d` clips at the cube's 0 to 1 range; values above are gone
before the next filter.

## Conversion

`colorspace=all=bt709:iall=bt601-6-625` and `zscale` convert primaries,
transfer and matrix; tags are a separate matter (`container-tags.md`
in `../h3/`). Run here on the tan patch to 10-bit: `zscale=m=709`
read Y 543, U 430, V 630; `colorspace` bt709 to bt2020 read Y 563,
U 428, V 584; bt601 to bt709 read Y 544, U 430, V 634. A conversion
moves the numbers while the picture is meant to stay: after one, view
the result under its new tags. HDR to SDR belongs to
`../h3/tonemap-operators.md`.

## Read-outs

`signalstats=stat=brng` flags out-of-range pixels (`delivery-limits.md`
in `../h3/`). `vectorscope` takes `mode` 0 to 5, `graticule` 0 to 3,
`envelope` 0 to 3 and `intensity` 0 to 1 (default 0.004, nearly
invisible on a small frame: raise it) [S10702]. `waveform` takes `mode`
column or row, `display` stack, parade or overlay, `filter` 0 to 7,
`scale` digital, millivolts or ire. Trap: `signalstats` Y is the coded
luma. On a 640 x 360 colour-bar frame the RGB-weighted luma mean was
0.3968 (101 of 255) and `signalstats` YAVG 103: the 2-code gap is the
limited-range offset, not an error. Compare like with like.

## Choosing

- A quick match of one shot to another for a draft: `eq` plus
  `colorbalance`. Not `curves`: it needs a ramp to set.
- A white-balance fix on a clip with a known cast: `colorcorrect` with
  `analyze=median`, then check the vectorscope. Not
  `colortemperature` alone: it also moves luma.
- A look the client has as a cube: `lut3d` tetrahedral after the
  right conversion. Not `haldclut`: a Hald image is a large PNG and
  adds a lossless-file step for nothing.
- A grade that needs a mask, a track or a keyed hue: not FFmpeg at
  all; write the spec for Resolve (`resolve-node-tree.md`) or the
  Blender engine.
- A number to test: `signalstats` for codes, then the waveform, never
  the eye alone.
