# Look: grade notes, palette, type, motion

Client: Rimal Roastery (fictional). Source:
`skills/creative-director/examples/rimal-brand-guidelines.md` v1;
numbers computed by `tools/contrast.mjs` (WCAG 2.2 relative luminance
formula, the same the pack's colour-accessibility.md names).

## Grade notes (there is no footage)

Every picture is drawn in code, so there are no corrections, no
exposure or white balance, and no secondary work. The look is the
palette. Space: sRGB drawing, rendered to BT.709 limited range, 4:2:0
H.264 (the render tags BT.709 on all four colour fields; checked in
the probe, 09). "Look" block: contrast 1.00, lift 0, gamma 1.00,
gain 1.00, saturation 1.00: no grade is applied; the brand colours are
exact in the drawing and can be checked from the render before
encoding (item 18). `do not touch`: the three brand colours.

## Palette

| Name | Hex | Role | Use here |
|---|---|---|---|
| Cream | F5EEE3 | neutral | grounds of shots 1, 3, 6; light text |
| Roast black | 1B1613 | neutral | grounds of shots 2, 4; text; door |
| Burnt orange | C8682F | core | wall of shot 5; stamp; bag; pill |
| Leaf green | 3C6E47 | accent | not used (guidelines: subscription only) |

Proportion: guidelines say 60 cream, 30 black, 10 orange or green.
This piece is built about 43 cream, 37 black, 20 orange by time
(6.5 s, 5.5 s, 3.0 s of 15 s); measured pixel shares are in 09.
The piece leans to orange because it is an advert, not a template;
this is a decision recorded in `11-gaps.md`.

Derived illustration tones (mixes in sRGB of the palette above, used
only inside the bean, the bag and the sky; never for text):

| Name | Hex | Mix |
|---|---|---|
| Sage (green bean) | 99AE95 | cream 50, leaf green 50 |
| Tan (light roast) | DA9E77 | cream 40, orange 60 |
| Brown (roasted) | 693B20 | black 55, orange 45 |
| Dark roast | 352217 | black 85, orange 15 |
| Night | 291D15 | black 92, orange 8 |
| Black lift | 312C28 | black 90, cream 10 (door panels) |

## Contrast matrix (computed)

| Text on ground | Ratio | Rule |
|---|---|---|
| Black on cream | 15.56 | any size |
| Cream on black | 15.56 | any size (guidelines say white on black
17.9; white is not in the palette, so cream is used) |
| Black on orange | 4.68 | passes 4.5 for body text; any size |
| Cream on orange | 3.33 | large text 24 px or more only; not used |
| Orange on black | 4.68 | passes; used for the curve and rings |
| Orange on cream | 3.33 | graphics only; no orange text |

Every text in the piece is black on cream, cream on black or black on
orange: all at least 4.5:1. The ratios are for the encoded values; the
frames are re-sampled in 09 (item 18) because compression moves
values. A greyscale test of shots 1 and 5 is in 09 (the orange wall
and black door must separate).

## Type

- Latin: IBM Plex Sans 700 (headlines) and 400 (supporting lines).
- Arabic: IBM Plex Sans Arabic 700 and 400. Real weights only; no
  italic, no faux bold; no letter-spacing on Arabic; Arabic is never
  animated by letter, only by line.
- Licences: SIL Open Font License 1.1 for both (copied in
  `docs/licences.md`). Installed from the package registry as
  `@fontsource/ibm-plex-sans` 5.3.0 and
  `@fontsource/ibm-plex-sans-arabic` 5.3.0.
- Arabic size against Latin: the guidelines say 6 per cent after
  overlaying x-heights; arabic-titles.md says 10 to 15; motion-numbers
  says 14 to 15. The x-height overlay was not run (no font tool in
  this environment). Headlines use 10 per cent (the lowest figure of
  the pack's range) and supporting lines 10 per cent; a person
  confirms the optical match (`person to confirm`, 09 item 21).
- Line heights: Latin 1.1 to 1.25 for display, 1.4 for small lines;
  Arabic 1.5 for display, 1.7 for small lines (guidelines: 1.4 and
  1.7).
- Digits: Western everywhere (prices, dates, phone, times).

## Motion rules (guidelines: "quick, confident, no bounce")

- One curve for everything that enters or settles: ease-out
  `cubic-bezier(0, 0, 0.2, 1)`. Travel between two resting places uses
  ease-in-out `cubic-bezier(0.4, 0, 0.2, 1)` (shot 4 only). No
  overshoot, no bounce.
- Entrances 6 to 12 frames (the guidelines' 300 ms text-in is 9
  frames); text slides 40 px, Arabic from the right, English from the
  left; transitions between shots are hard cuts only (the pack asks
  for at most two types; this piece uses one).
- Cards that hold into a cut carry no exit animation: the cut is the
  exit. Cards that leave inside a shot are none.
- At most two things animate at once. Nothing flashes: no luminance
  change of more than 10 per cent of the frame between two frames,
  except the cuts, of which there are five (measured in 09, item 24).
- Logo: stamp lands 6 frames then holds static: the guidelines'
  1.2 second reveal is shortened to 0.2 s because the 15 second slot
  cannot spare it; a gap (the pack has no value for 15 second ads).
