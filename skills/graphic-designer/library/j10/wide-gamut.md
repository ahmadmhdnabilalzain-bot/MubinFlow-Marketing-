# Wide gamut, HDR and contrast

Verified: 2026-12-14 (W3C, MDN, WebKit, APCA pages read; conversions
computed here).

Use when: a brand colour looks dull on a modern phone, a design uses
Display-P3 or oklch, HDR images or video are in the brief, or contrast
is being judged. Not for: the basic colour pack (see [colour](
../../frameworks/colour.md)); press colour (see [print vendor and
proofs](print-vendor-and-proofs.md)).

Map: gamut from "Gamut"; CSS from "In CSS"; HDR from "HDR"; contrast
from "Contrast"; the choice from "Choosing".

## Gamut

- Display-P3 is a superset of sRGB, about 50 percent larger by area;
  most extra colour is in greens and reds, blues gain little. [S8634]
- Rule: build the brand in sRGB first so it works everywhere, then add
  a P3 version for screens that can show it. [S8634]
- Starting point: keep the sRGB value as the source of truth; pick
  the P3 value to be the same hue and a little more chroma, never a
  different colour. [judgment]
- Depart when: the brand colour is a neon or a deep green that sRGB
  clips; then specify the P3 value and the sRGB fallback in the kit.
- Trap: converting an sRGB value into P3 by number; `rgb(0,255,0)`
  and `color(display-p3 0 1 0)` are different colours.
- Trap: a gradient from an in-gamut to a clipped colour shows a band;
  check it on both an sRGB and a P3 screen.

## In CSS

- Syntax: `color: color(display-p3 1 0.5 0);` sets a P3 colour. Put the
  sRGB line before it so older browsers keep the first: `color:
  rgb(0 255 0); color: color(display-p3 0 1 0);`. [S8634][S8630]
- `oklch(L C H)` gives lightness, chroma and hue in a perceptual space;
  steps in lightness look even, which suits palettes and states.
  Values outside the screen's gamut are mapped by the browser. [S8631]
- `@media (color-gamut: p3)` tests for a P3-capable screen;
  `rec2020` also exists; `srgb` matches nearly all screens. [S8632]
- Rule: use the media query to swap the vivid values; do not detect by
  user agent. [S8632]
- Do not export a P3 colour to a print file: press profiles differ and
  the gamut maps down. Give the vendor the CMYK or spot value (see
  [print vendor and proofs](print-vendor-and-proofs.md)).

## HDR

- `@media (dynamic-range: high)` tests whether the device can show high
  dynamic range; it does not say the setting is on. [S8633]
- Rule: HDR is for photographs and video where highlights carry the
  message, not for interface text or logos. Brand colour in HDR
  video must be checked on an HDR screen and an SDR one. [judgment]
- HDR delivery details of video are in [ffmpeg](../../../ffmpeg/SKILL.md);
  colour grading is the film editor's.
- Trap: an HDR image shown on an SDR screen with no tone-mapped
  version; deliver both.

## Contrast

- WCAG 2.2 sets a ratio of 4.5:1 for normal text and 3:1 for large
  text. [S8649]
- APCA is a newer method that judges contrast by perceived lightness
  difference (Lc); its notes suggest Lc 75 as the floor for body text
  columns and Lc 90 as a ceiling for very large bold text. It is a
  candidate for a future standard, not the required test today. [S8635]
- Rule: test against the WCAG 2.2 ratio, and use APCA as a second opinion
  on thin type, light text on colour and dark mode. [judgment]
- Never claim compliance from a ratio alone; say what was measured.

## Ran here

- P3 to sRGB conversion with the standard matrices (node snippet):
  `color(display-p3 0 1 0)` maps to sRGB (-0.225, 1.042, -0.079), so
  it is outside sRGB (components below 0 or above 1); P3 orange
  (1, 0.5, 0) maps to (1.177, 0.181, -0.036), also outside. The
  contrast of `#767676` on white computed as 4.54:1, a pass for normal
  text. Not run: a P3 screen test; no wide-gamut display here.

## Choosing

- sRGB only: a tool, document or brand with muted colour. Misfit: a
  luxury or beauty brief where vividness is the point.
- sRGB plus a P3 upgrade: most consumer brand sites. Misfit: a team
  with no one to check both.
- oklch palette: a design system with many tints and dark mode.
  Misfit: a client whose guidelines are CMYK and hex only; convert
  once and store hex.
- HDR media: a product film or hero image on a premium site. Misfit:
  social posts, where platforms re-encode.

## Quality gate

- sRGB source value and P3 value recorded for each vivid colour.
- Fallback line exists before the P3 line.
- Contrast ratios measured and listed, not claimed.
- HDR assets have an SDR version.
- Print values supplied as CMYK or spot, not as P3.
