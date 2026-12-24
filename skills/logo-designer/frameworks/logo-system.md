# Framework: a logo system across sizes

Verified: 2026-12-14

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
   idea is ink traps for printed small text [S19][S19100]; here the small form
   is a design choice, not a trap.
3. Set sizes from use, not from taste. For each use write the smallest
   size and the form. The minimum sizes are in
   [marks that scale](marks-that-scale.md), the one source; do not
   restate them here.
4. Build the clear space as a count of one unit taken from the mark
   (such as the bowl height), and use half of it for small forms
   [judgment].
5. Set the icon layers: art inside the safe zone of the 108 dp layer,
   with an opaque background layer, and a monochrome layer for themed
   icons [S4]. Apple icons are assembled in the maker's tool from
   square unmasked layers [S6]; supply layers, not rounded corners.
6. Colour roles: one primary, one dark, one light, and at most one
   accent. These are palette roles: a mark or a card face uses two at
   most, and so does the small form. Check contrast by the
   brand kit's AA checks.
7. Run the render set with `smallSizeCheck` (`packages/vector-kit`):
   it renders at 16, 24, 32 and 80 px and flags lost detail. Clean
   the paths with svgo through the kit's `cleanSvg` and render PNGs
   with resvg through `renderPng`.
8. Hand the signed forms to the brand kit; do not export by hand.

## What the platforms and the practitioners say, read 14 Dec 2026

- Android adaptive icons: layers are 108 by 108 dp; the inner 66 by
  66 dp is never clipped by the maker's mask; a logo should be at
  least 48 and at most 66 dp; one monochrome layer serves themed
  icons [S13406]. So step 5 above has numbers: draw the symbol to fit
  66 of 108, about 61 per cent of the width.
- A practitioner's rule: a logo today must come apart into its parts
  and be rebuilt in other ways without losing its character, and the
  mark now carries as much weight as the wordmark [S13407]. Draw the
  family from the start as parts, which is this file's first step.
- The same source sketches on paper first and chooses the type
  alongside the sketch, not after it [S13407].

## Choosing

- Full family (all six forms): fits a brand with a site, an app and
  print. Does not fit a one-sign shop; why not: unused forms cost
  review time and drift apart.
- Symbol plus wordmark only: fits a small service brand. Near
  alternative, a monogram: fits a long name; why not for a short
  one, the name is already the mark.
- A hand-drawn optical small form: fits any mark under 24 px. A
  scaled copy fails because strokes thin out and gaps close.
- Icon layers (Android, Apple): fits an app job only; supply layers,
  not rounded corners [S13406].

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
