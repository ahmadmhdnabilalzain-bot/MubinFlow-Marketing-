# Look and title artifacts

Read when writing grade notes or a title sheet. Each is exact enough
for a renderer or a person in any editor to rebuild it. Examples use the
fictional Daleel Home Care and Rimal Roastery. A person confirms the
look on a calibrated screen and reads any Arabic.

## Grade notes

Definition: the colour decisions as numbers with units and defined
operations. Done when every value has a unit, every operation says what
it does and where in the chain, and a second colourist could rebuild
the grade.

Operations, in chain order (name them exactly so):
- **Input transform**: from the clip's tagged space to the working
  space; named in and out spaces. Log clips get the technical
  transform here (colour-scopes-and-transforms.md).
- **Exposure** in stops: a gain on linear light, factor `2^stops`
  (+0.5 stop is x1.414), applied before contrast.
- **White balance**: source illuminant in kelvin and tint on a scale
  of -100 (green) to +100 (magenta), adapted to the working white
  (D65 for BT.709).
- **Contrast**: a factor around a pivot, both on a 0 to 1 signal scale
  (pivot 0.40 [judgment]); above 1 steepens.
- **Lift, gamma, gain**: lift is an offset (+0.02 raises blacks by 2
  per cent of signal), gamma is a power (out = in^(1/gamma)), gain is
  a multiplier; each as a number, 1.00 or 0.00 for no change.
- **Saturation**: a factor on chroma, 1.00 for no change.
- **Secondary**: hue range in degrees on a 0 to 360 HSL wheel,
  saturation and luma range on 0 to 1, softness in degrees of
  feather, then the change as a factor, hue shift in degrees or gain.
- **Output transform**: working to delivery space, range and tags.

Fields: project; frame rate; colour space in, working, out; per shot
or group: the operations above; `skin` (measured hue angle offset from
the skin line, in degrees); `look` (name and how built);
`reference frames` (frame ids); `do not touch`.

```
Grade notes  Daleel Home Care  spot 16:9, 25 fps
space in: BT.709 primaries and transfer, limited range (phone files,
  tagged); working: same; out: BT.709, limited range, 4:2:0 H.264
shots 01-04 (interior, hero frame F-01-0120):
  exposure +0.5 stop; white balance source 4800 K tint +4 to D65;
  contrast 1.08 pivot 0.40; lift +0.02, gamma 1.00, gain 1.00;
  saturation 1.00; skin 6 degrees from skin line
shot 05 (exterior, frame F-05-0030):
  exposure -0.3 stop; white balance source 6200 K tint 0 to D65;
  secondary: hue 195-215 degrees, saturation 0.25-1.00, luma
  0.40-0.95, softness 12 degrees, saturation factor 0.90 (sky)
look "Daleel clean": lift +0.02 on all shots, contrast 1.08; the brand
  blue is used exactly in logos and titles only, never pushed in footage
do not touch: uniform colour, van paint, customer faces
```

## Title sheet

Definition: every piece of on-screen text, one row each, with its
text, language, direction, timing, box, style and motion, in numbers.
Done when a renderer needs nothing else to draw it and every row has
been proof-read by a person who reads the language.

Header: canvas size in pixels, frame rate, safe zone box (from
platform-specs), numeral set, default fonts.

Fields per row: `id`; `kind` (name card, lower third, headline, price,
call to action, logo); `text` exactly as shown, one line per row line;
`language` and `direction` per line; `align` per line (`right` for
right-to-left lines, `left` for left-to-right lines); `in`, `out` as
timecodes; `box` as `x y w h` from the top left in canvas pixels with
`padding`; `font` family and weight per script; `size` in pixels and
`line height` as a factor of size; `colour` and `background` as hex and
opacity; `numerals` (Western or Arabic-Indic); `motion`: property,
from, to, distance in pixels, length in frames, easing as cubic-bezier
control points (motion-numbers.md); `safe zone` result.

```
Title sheet  Rimal Roastery  canvas 1080 x 1920, 24 fps
safe zone x 72-1008, y 220-1560 (per platform-specs); numerals Western
T01 name card  in 00:00:04:00  out 00:00:08:00 (4.0 s)
  box x72 y1270 w936 h288, padding 24 px
  l1 "ليلى الراشد"  ar rtl  align right  Noto Sans Arabic Bold 55 px
     line height 1.4
  l2 "المؤسِّسة"  ar rtl  align right  Noto Sans Arabic Regular 41 px
     line height 1.4
  l3 "Layla Al Rashid"  en ltr  align left  Noto Sans Bold 48 px
     line height 1.25
  l4 "Founder"  en ltr  align left  Noto Sans Regular 36 px
     line height 1.25
  colour #FFFFFF on #1B1B1B at 70 per cent opacity
  motion in: x +60 to 0 px, 8 frames, cubic-bezier(0, 0, 0.2, 1),
    opacity 0 to 1, 6 frames, linear
  motion out: opacity 1 to 0, 6 frames, cubic-bezier(0.4, 0, 1, 1)
  safe zone: box inside (y 1270-1558)
```

(Gloss: Layla Al Rashid, the founder.) Line heights times sizes plus
padding give the box height: 77 + 57 + 60 + 45 + 48 = 287, set to 288.
Arabic is 14 to 15 per cent larger than its Latin partner (55 against
48, 41 against 36).

## Failure modes

- Grade values with no unit or operation: "+10 contrast" cannot be
  rebuilt; say the factor and the pivot.
- A title row with no direction per line.
- Sizes that disagree with arabic-titles.md: Arabic at about 15 per
  cent above its Latin partner in the same row pair.
