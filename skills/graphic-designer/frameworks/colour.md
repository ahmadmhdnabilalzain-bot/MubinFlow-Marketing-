# Colour and contrast

Verified: 2026-12-14 (contrast pages of WCAG 2.2 read today: [S19702],
[S19706], [S19716]).

## When to use

Use when building a palette, checking text or UI legibility, or
choosing a colour space for export. Skip palette invention when the
client has `brand-guidelines`: use their values and extend only with
Creative Director sign-off.

## Contrast rules

- Text and images of text: at least 4.5:1 against the background; large
  text at least 3:1. Large means 18 pt or more, or 14 pt bold or more
  [S19702]. At 1080 px canvas scale, treat 24 px and above as "large" only
  when shown at full width; judge by the size on a phone [judgment].
- Graphical objects and UI parts needed to understand content (chart
  lines, icon-only buttons, input borders): at least 3:1 against
  neighbours [S19706].
- The enhanced level is 7:1 for text, 4.5:1 for large text [S19716]. Use it
  for small legal text and for audiences with likely low vision.
- WCAG 3.0 is still a draft; its contrast method was undecided when
  checked [S2]. Measure with the WCAG 2 ratio now. A tool
  that reports APCA values is a second opinion, not a pass.
- Logos are exempt from the text rule [S19702]; still keep the logo at
  3:1 or more against its ground so people can find it [judgment].

## How to measure

1. Take the actual rendered pixel colours, not the brand-book value
   when the layer has opacity or sits on a photo.
2. Compute relative luminance and ratio, or use a checker; for images,
   sample the 5 worst points under the text.
3. Record each pair in the `design-deliverable` as `#fg on #bg = n:1`.
   Done when every text pair has a ratio, and all meet the rule above.

## Building a palette (working method) [judgment]

1. One primary brand colour, one dark neutral, one light neutral, one
   accent for calls to action. Add a second accent only if the brand
   already owns one.
2. Build 9 steps of each (50 to 900) so text and surface pairs exist at
   every ratio you need. Document which steps pass 4.5:1 with white and
   with the dark neutral.
3. The call-to-action colour must differ from every other element and
   pass 3:1 against its surroundings and 4.5:1 for its label.
4. Limit any asset to the neutral pair, the primary and one accent:
   three hues at most.
5. Do not use red and green as the only pair of meaning (price
   up/down, valid/invalid): add labels or icons [S1].
6. Dark-mode and image-heavy placements need their own pairs; test
   them rather than inverting.

## Smallest passing step [judgment]

Use when a pair fails by a little and the ask is "just enough",
"darker" or "the smallest change". Contrast does not move evenly with
lightness, and a hex rounded by hand can move the colour half a unit,
so never state a step you did not compute.
1. Name the model: HSL lightness (CSS `hsl()`) or OKLCH lightness
   (the ramp tool in `tools.md`). One model for the whole answer.
2. Compute the ratio now and write it: `#fg on #bg = n:1`.
3. Move by exactly one unit of lightness, hue and saturation held,
   convert to hex, recompute the ratio. If it still fails, move one
   more unit and recompute. Stop at the first pass.
4. Report the steps taken, the new hex and the ratio before and after.
   Check that the new colour sits beside the brand step without
   looking like a different colour; if not, change the other side of
   the pair instead.
Worked case (fictional): white label on `#2E8B6A` = 4.19:1, under
4.5. In HSL that green is 159, 50.3 per cent, 36.3 per cent. One
unit down (lightness 35.3) is `#2D8767` = 4.40:1, still under. Two
units (34.3) is `#2B8364` = 4.63:1, a pass. The answer is two units,
and the report gives both rows, not a guess of "one point".

## Colour spaces

- Screen assets: export in sRGB. Hex, rgb() and hsl() values in CSS
  are sRGB [S5]. Embed an sRGB profile so apps do not guess [S3].
- Display P3 is around 50% larger than sRGB [S5]; CSS can name it
  with `color(display-p3 ...)` and test support with the
  `color-gamut` media query [S4]. Use it only for hero web graphics
  where saturated brand colours matter, with an sRGB fallback.
  Social platforms convert uploads; deliver sRGB.
- Print: CMYK per the printer's profile (see print basics). A brand
  colour converted from sRGB to CMYK shifts; ask the printer for a
  proof for any colour the client calls "must match".

## Colour meaning in the UAE

Green is widely positive and associated with the national and religious
context; white and gold signal formality; black and gold read luxury.
Red is alarm or sale. Use national colours only with the guidance in
the UAE file. Meanings shift by audience: do not assume [judgment].

## Worked mini-example

Palette for Rimal Roastery (fictional). Primary #12372A, light
neutral #F7F1E8, dark neutral #1B1B18, accent #F2A33A. Pairs:
#F7F1E8 on #12372A and #F2A33A on #12372A are both used for text;
measure both and record the ratios. If amber on green falls under
4.5:1 for a 30 px line, use cream for that line and keep amber for
the 120 px figure, which needs 3:1 only.

## Failure modes

- Passing in the design tool, failing after JPEG compression adds
  banding on gradients. Check the exported file.
- Brand colour used for small text because "it is the brand colour".
  Propose a darker step for text and keep the brand step for fills.
- Colour drift across files: pull values from tokens, not an eyedropper.

## If results are bad, check first

Greyscale preview. If the first-level element and the call to action
vanish, fix value contrast before touching hue.

## Sourced detail and traps

- Contrast is computed from luminance, not hue; people with colour
  vision deficiency still see light-dark contrast, so a hue change with
  no luminance change does not help them [S15809].
- Ratios are not rounded: 4.499:1 fails 4.5:1 [S15809]. Write the
  unrounded figure in the deliverable.
- The 3:1 rule covers each state of a control (focus, selected) and the
  graphics needed to read a chart; inactive controls are exempt
  [S15810].
- Trap: a brand colour tested on white passes, then the same colour as
  a button fill with white label fails; test the pair actually used.
- Trap: opacity and overlay modes change the rendered pixel; measure
  the rendered pair, not the token.
- Trap: a gradient has many pairs; measure at its lightest point under
  the text.

## Choosing

- Brand supplied with values: use them; fix failing pairs by moving the
  text colour, not the brand colour. Not a "corrected" brand blue,
  which the client never approved.
- No palette supplied: build the 9-step ramps and choose pairs from
  them. Not a hand-picked set of hex codes, which will not extend.
- A pair fails by a little: the smallest-passing-step method, one
  model for the whole answer. Not a visual guess.
- Print and screen both: define the screen value first, then the
  nearest ink build (see print basics). Not the reverse, because ink
  cannot reach many screen colours.
- Near alternative to WCAG ratio: APCA values; use as a second opinion
  only, because the standard is still the WCAG 2 ratio.
