# Look and title artifacts

Verified: 2026-12-14 (ITU pages read: BT.709-6 and BT.1886 in force)

Read when writing grade notes or a title sheet. Each is exact enough
for a renderer or a person in any editor to rebuild it. Examples use the
fictional Daleel Home Care and Rimal Roastery. Blind model viewers and the
scopes check the look (no screen is claimed calibrated); an automated check
reads any Arabic.

## Grade notes

Definition: the colour decisions as numbers with units and defined
operations. Done when every value has a unit, every operation says what
it does and where in the chain, and a second grading artist could rebuild
the grade.

Signal scale: every value below acts on the encoded signal `E` of each
colour channel (red, green, blue) on a scale of 0 to 1. For 8-bit
limited-range video, `E = (code - 16) / 219` for the colour channels
and luma; chroma is `(code - 128) / 224`. [S12][S17652] The codes come from the
tagged YCbCr by the tagged matrix (BT.709 coefficients 0.2126, 0.7152,
0.0722 for luma). [S12][S17652] Values are not clipped until the output step.

Operations, in chain order, each defined as a formula or named method:
1. **Input transform**: from the clip's tagged space to the working
   space; named in and out spaces. Log clips get the technical
   transform here (colour-scopes-and-transforms.md).
2. **Exposure** (per shot, correction): decode to linear light with the
   reference power law, `L = E^2.4` [S15][S17660] (the
   recommendation's formula carries black-level terms and gamma 2.404;
   2.4 is the working figure); scale `L2 = L x 2^stops`
   (+0.5 stop is x1.414); re-encode `E = L2^(1/2.4)`.
3. **White balance** (per shot, correction): in linear light, scale
   red, green and blue by gains that map the shot's source white point
   to the working white D65 (von Kries adaptation, normalised so green
   is 1). The source white point is the blackbody (Planckian) chromaticity
   at the stated kelvin, moved by the tint; one tint unit is 0.0003 in
   CIE 1960 uv distance, perpendicular to the Planckian locus, and
   positive tint moves toward magenta.
4. **Secondary** (per shot, correction): a matte is the product of
   three trapezoids: hue (HSL hue angle of the encoded colour, 0 to 360
   degrees), saturation (HSL saturation, 0 to 1) and luma (Y' computed
   from the encoded colour with the luma coefficients, 0 to 1). Each
   has a low and high limit and its own feather: the width of the
   linear ramp from 0 to 1 beyond each limit, in degrees for hue and in
   0-to-1 units for saturation and luma. The change is weighted by the
   matte: `factor_applied = 1 + matte x (factor - 1)`.
5. **Look** (once for the whole piece, the same numbers on every shot,
   after the corrections above, never repeated inside a shot's own
   values): in this order
   - contrast: `E = pivot + (E - pivot) x c` with pivot 0.40 on the
     encoded scale [judgment] and `c` a factor, 1.00 for no change;
   - lift, gamma, gain as one formula per channel:
     `E = max(0, gain x E + lift) ^ (1 / gamma)`; lift 0.00, gamma
     1.00 and gain 1.00 change nothing;
   - saturation: `C = Y' + s x (C - Y')` on each colour channel, which
     scales chroma by `s`; 1.00 for no change.
6. **Output transform**: working to delivery space, tags and range:
   `code = round(E x 219 + 16)` for limited-range luma.

Fields: project; frame rate; colour space in, working, out; per shot
or group: exposure, white balance, secondary; the `look` block once
(name, contrast, lift, gamma, gain, saturation); `skin` per shot
(measured hue angle offset from the skin line, in degrees);
`reference frames` (frame ids); `do not touch`.

```
Grade notes  Daleel Home Care  spot 16:9, 24 fps
space in: BT.709 primaries and transfer, limited range (phone files,
  tagged); working: same; out: BT.709, limited range, 4:2:0 H.264
shots 01-04 (interior, hero frame F-01-0120):
  exposure +0.5 stop; white balance source 4800 K tint +4 to D65;
  secondary none; skin 6 degrees from skin line
shot 05 (exterior, frame F-05-0030):
  exposure -0.3 stop; white balance source 6200 K tint 0 to D65;
  secondary hue 195-215 degrees feather 12, saturation 0.25-1.00
  feather 0.05, luma 0.40-0.95 feather 0.05, saturation factor 0.90
look "Daleel clean" (all shots 01-05, once, after the above):
  contrast 1.08 pivot 0.40; lift +0.02, gamma 1.00, gain 1.00;
  saturation 1.00
brand blue used exactly in logos and titles only, never pushed in
  footage
do not touch: uniform colour, van paint, customer faces
```

## Title sheet

Definition: every piece of on-screen text, one row each, with its
text, language, direction, timing, box, style and motion, in numbers.
Done when a renderer needs nothing else to draw it and every row has
been proof-read by the machine Arabic check and the reader panel.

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
arabic size and line heights: the measured match of the pair (here
  line height Latin 1.4, Arabic 1.7)
safe zone: the destination's margins from platform-specs (here the
  vertical-ad margins of 14 per cent top, 35 bottom, 6 sides, which on
  this canvas leave x 65-1015, y 269-1248); numerals Western
T01 name card  in 00:00:04:00  out 00:00:08:00 (4.0 s)
  box x72 y920 w936 h320, padding 24 px
  l1 "ليلى الرشيد"  ar rtl  align right  Noto Sans Arabic Bold 51 px
     line height 1.7
  l2 "المؤسِّسة"  ar rtl  align right  Noto Sans Arabic Regular 38 px
     line height 1.7
  l3 "Layla Al Rashid"  en ltr  align left  Noto Sans Bold 48 px
     line height 1.4
  l4 "Founder"  en ltr  align left  Noto Sans Regular 36 px
     line height 1.4
  colour #FFFFFF on #1B1B1B at 70 per cent opacity
  motion in: x +60 to 0 px, 8 frames, cubic-bezier(0, 0, 0.2, 1),
    opacity 0 to 1, 6 frames, linear
  motion out: opacity 1 to 0, 6 frames, cubic-bezier(0.4, 0, 1, 1)
  safe zone: box inside (x 72-1008, y 920-1240)
```

(Gloss: Layla Al Rashid, the founder.) Line heights times sizes plus
padding give the box height: 87 + 65 + 67 + 50 + 48 = 317, set to 320.
The Arabic sizes follow the guidelines' ratio (this pack does not set
one; see arabic-titles.md). Bilingual files take the language token `bi`.

## Failure modes

- Grade values with no unit or operation: "+10 contrast" cannot be
  rebuilt; say the factor and the pivot.
- A title row with no direction per line.
- Sizes that disagree with arabic-titles.md: the Arabic-to-Latin ratio
  changes from one row pair to the next, or ignores the guidelines.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A series: the grade note names the look once and each shot's offsets.
- A bilingual title: a title sheet per language with the shared timing.
- A client revision: update the sheet's version and say what changed;
  never overwrite a version.
