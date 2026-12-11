# Framework: a logo system across sizes

Verified: 2026-12-11

## When to use

Use it to turn one signed route into a small family of forms that all
read as the same brand, and to say which form is used where. The
marks-that-scale framework lists the minimum set and the icon rules;
this one sets how the forms are drawn and tied together.

## The family

- Primary lockup: mark and names, both orders (Arabic right and Latin
  right).
- Secondary lockup: stacked, for square spaces.
- Compact: wordmark or mark alone for names over about 14 characters.
- Symbol or monogram: for avatars, app and favicon.
- Optical small form: a redrawn form for 16 to 32 px.
- One-colour and reversed forms: for stamps, engraving, embroidery,
  dark grounds.

## In the studied library

File names are in [logos index](../../taste/library/logos/index.md). The family
is cut
from the mark, never added to it: `mastercard.md` and
`saks-fifth-avenue.md` take pattern and frames from the logo's own
geometry; `slack.md` builds the symbol from two parts that make
the rest; `garde.md` and `the-public-theater.md` name the one rule
that never bends so the others can.

## How

1. Name the invariants once: stroke width relation, corner radius,
   terminal style, the three or four angles used, the colour roles. A
   form that breaks one is not part of the system.
2. Draw the optical small form by hand, not by scaling: heavier
   strokes, wider spaces, fewer details, larger dots. The relation of
   the big and small forms is a step list on the sheet (what thickened,
   what dropped, what opened), so a reviewer can repeat it. A related
   idea is ink traps for printed small text [S19]; here the small form
   is a design choice, not a trap.
3. Set sizes from use, not from taste. For each use write the smallest
   size, and the form: favicon 16 and 32 px (symbol only), avatar
   (symbol, round crop), lockup 80 px wide on screen and 20 mm wide on
   print [judgment].
4. Build the clear space as a count of one unit taken from the mark
   (such as the bowl height), and use half of it for small forms
   [judgment].
5. Set the icon layers: art inside the safe zone of the 108 dp layer,
   with an opaque background layer, and a monochrome layer for themed
   icons [S4]. Apple icons are assembled in the maker's tool from
   square unmasked layers [S6]; supply layers, not rounded corners.
6. Colour roles: one primary, one dark, one light, and at most one
   accent; the small form uses no more than two. Check contrast by the
   brand kit's AA checks.
7. Run the render set with `smallSizeCheck` (`packages/vector-kit`):
   it renders at 16, 24, 32 and 80 px and flags lost detail. Clean
   the paths with svgo through the kit's `cleanSvg` and render PNGs
   with resvg through `renderPng` (names follow the VK1 brief;
   confirm in the package index).
8. Hand the signed forms to the brand kit; do not export by hand.

## Worked mini-example

Tamar Bakery (fictional): the full lockup shows a loaf and two names.
The compact form keeps the Latin name only. The symbol keeps the loaf
without steam. The small form thickens the loaf outline from 2 to 3
units and opens the gap between loaf and crust by 1 unit. Favicon uses
the small form in one colour.

## Failure modes

- A scaled copy offered as the small form.
- More than one accent in the small form: muddy at 16 px.
- A symbol that only exists in colour.
- Forms drawn at different times with different corners: two brands.
