# Framework: variants by ground, dark mode and reversed forms

Verified: 2026-12-14

## When to use

Use it when the mark must appear on photographs, on colour, on a
dark screen or in one colour: a set of variants by ground, with a
rule for each. The file matrix says which files exist
([file matrix](../../frameworks/file-matrix.md)); this one says which
variant a ground needs and how to test it.

## Rule

Every ground gets one named variant; no mark is placed on a ground
where no variant is named. Grounds: light, dark, mid, photograph,
brand colour.

## The set

1. Full colour on light.
2. Full colour on brand dark, if the colours hold.
3. Reversed: white or the light brand colour on dark and mid.
4. One colour black, for stamps, fax-like print and engraving
   ([marks for making](../../frameworks/marks-for-making.md)).
5. One colour white, for photographs.
6. Monochrome for themed icons (Android has a monochrome layer
   [S8203]).

## Contrast check

Text that is part of a logo has no contrast rule under WCAG 1.4.3
[S8200], and logos are exempt from 1.4.11 [S8201]. That is no
permission: where the logo is also a control (the home link) the
guideline says to choose a variant with enough contrast [S8201].
Starting point: aim at 3:1 or more for the mark's shapes on the
ground; 4.5:1 where thin text sits in the mark [judgment].
Run `logo-checks.mjs contrast <fg> <bg>`.

Run here (14 Dec 2026): `contrast '#0b3d2e' '#ffffff'` returned 12.2;
the same green on `#101820` returned 1.47, so the full-colour variant
fails on that dark ground and the reversed variant is needed.

## Dark mode in the file

An SVG can carry a media query so one file swaps its colour with the
system theme [S8202][S8204]. Run here: a one-shape SVG with
`@media (prefers-color-scheme: dark)` was opened in Chromium; its fill
read rgb(11, 61, 46) in light and rgb(242, 239, 230) in dark. The
flip works in a favicon and in an `<img>`; inside an HTML `<svg>` it
follows the page's setting, so also set a class for a manual toggle.

## Starting point for the swap

- Do not invert: invert turns a green into a pink and a shadow into
  a glow. Pick the light brand colour for dark.
- Gradients: flatten to one stop or move to the light end.
- Photograph grounds: place the mark on a calm area in the white or
  one-colour variant; never over a busy face or text, on no plate.
- Mid grounds (grey 40 to 60 per cent luminance) fail both black and white;
  move the mark to a lighter or darker area, or grade the ground.

## When to depart

- Brand-colour grounds: the mark takes the white or black variant that
  tests higher; write the pair.
- Print on dark stock: a white ink needs a knock-out and a
  trap; a printer's view.

## Trap

Pure white on a pure black screen glares in dark mode; use the brand's
off-white. Another: transparent PNGs with a dark halo from
pre-multiplied edges. Another: testing only in the design tool, never
in the browser's own dark mode.

## Choosing

- One file with a media query: fits favicon and web header; does not
  fit email (clients strip styles) or print. Why not two files:
  fewer files, one source.
- Two files by name: fits email, social, print; more to keep.
- White or one-colour variant: fits photographs and mid grounds; no
  floating plate behind the mark (4ai).

## Worked example (invented)

Najd Dates, mark green #0b3d2e with gold. Light ground: full colour,
12.2:1. Dark ground #101820: the green fails (1.47:1), so reversed in
#f2efe6, which tests at 15.56:1. Photograph: white one-colour on a
calm area. Web header: one SVG with the media query. Sources S8200,
S8201, S8202, S8204.
