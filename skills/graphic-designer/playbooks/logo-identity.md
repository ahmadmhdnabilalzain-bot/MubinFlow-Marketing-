# Playbook: logo and identity execution

Verified: 2026-12-14

## Trigger

A client needs a logo built, cleaned up or applied: new brand, a
trace of a poor file, a variant set, or identity guidelines.

Router: the Brand Identity Designer owns the logo (`skills/logo-designer`: the
routes, the drawing, the tests and the files); the same agent's
business-kit pack (`skills/business-kit`) holds the cards. This
playbook holds only what the Graphic Designer adds when applying a
signed identity.

## Inputs

`creative-direction` (concept), existing marks and files, `brand-guidelines`
if any, `creative-brief`, usage list (where the logo appears).

## Steps

1. Audit usage: list every place the logo appears (avatar, favicon,
   letterhead, signage, video end card, home-screen icon). Done when the list
   has sizes for each.
2. Construct in vector on a grid. Build the primary lockup first;
   check at 16 px (favicon) and 1 m (signage).
3. Draw required variants: primary, stacked, horizontal, icon only,
   one-colour (dark), reversed (on dark), greyscale. Each must work
   without gradients if it will be printed on one colour.
4. Set clear space: use a unit taken from the mark (for example the
   height of a letter or the icon x) and set clear space as 1x on all
   sides; for small sizes 0.5x [judgment]. Write it as a diagram spec
   with values.
5. Set minimum sizes from the Brand Identity Designer's `marks-that-scale.md`
   (`skills/logo-designer/frameworks`), the one source; test
   legibility there.
6. Colour: record palette values in sRGB hex, CMYK values from the
   print profile and, for every colour, the nearest Pantone reference
   labelled "confirm on the swatch book"; measure contrast of each
   pair (colour framework).
7. Arabic lockup: only when the client has an Arabic name (a Latin
   brand name stays in Latin letters): design the Arabic wordmark in
   the same pass, not a Latin mark with Arabic text added (Arabic typography
   and bilingual playbooks). Arabic marks read right to left; decide lockup
   stacking and alignment.
8. Misuse list: stretching, recolouring, effects, busy backgrounds,
   cropping; show each as a spec, not a picture.
9. Export: SVG (clean, outlines, under 10 KB), PDF vector, PNG at 1x
   2x 3x with transparency, favicon set, social avatars sized per
   `platform-specs`.
10. Trade mark: the client must check registrability with a
    professional. The agency makes no registration or uniqueness claim
    in files, notes or guidelines [judgment].
11. Compile identity guidelines: logo, colour, type, imagery, layout,
    do and do not, in the brand template system.

## Writing the identity decision as data

When the identity is signed, it is written as data for
`packages/brand-kit`, and the package builds the files; the designer
does not export by hand. The decision holds:

- **The mark** as shapes on a grid (path data, rectangles, circles,
  polygons), each filled with a palette colour. Curves only, no arc
  commands. A hole is a path wound the other way, never a shape
  filled with the paper colour.
- **The wordmarks** as text, a font named in the registry and a
  colour. The package shapes the line (Arabic joins and direction)
  and then converts it to outlines. Arabic is its own wordmark, in an
  Arabic face; a Latin face for Arabic text is refused.
- **Clear space** as x, a fraction of the mark's height, and how many
  x; **smallest sizes** (print mm, screen px, icon px); the gap
  between mark and wordmark; the cap height of the wordmark against
  the mark.
- **The palette** (hex; CMYK only as a starting point for a printer's
  proof), the colour of the one-colour version, the paper colour, and
  every text and background pair with its use.
- **The type** for Latin and Arabic, from fonts whose licence allows
  logo use, outlining and delivery.

A new symbol is designed by one of our picture models from a written
idea, one colour first and without letters, then made a clean vector
master and checked against the picture; the letters are code. No image
model draws letters, Arabic or a client's existing logo. A client's logo
supplied as a bitmap is redrawn as shapes on a grid.

## What the package refuses

- A logo as a bitmap, a traced picture, or an SVG with live text, an
  embedded image, a reference, a gradient or a transform.
- A colour outside the palette in any file (SVG, PDF, PNG).
- A text and background pair under WCAG AA, with the ratio stated.
- A mark whose strokes or counters fall under one pixel at the
  smallest stated size.
- A lockup whose artboard leaves less than the clear space, or whose
  parts overlap.
- Arabic that is not shaped and joined, not right to left, or is a
  mirrored Latin lockup.
- A font whose licence does not allow commercial use, outlining and
  logo use, or that is not in the registry with its licence text.

A kit is written only when every check passes; a refusal lists the
reasons, and the fix is made in the decision, not in the files.

## Decision points

- Redraw vs trace: always redraw from a bitmap; auto-trace leaves
  wobbles.
- Gradient logos: provide a flat version at the same time.
- Wordmark vs symbol: if the name is longer than about 14 characters,
  provide a compact symbol for small spaces.
- Generated marks: the symbol only, never letters or a raw trace.

## Quality gate

Works at 16 px; works one-colour; works reversed; Arabic and Latin
versions balanced; files named per convention; rights recorded.

## Output

`design-deliverable` plus the identity guideline sheet.

## Failure modes

- A logo that only works on white.
- Fonts not outlined in the logo file.
- Clear space defined in words only.

## Effort

Clean-up and variants: one day; new identity: handled with the
Creative Director in rounds.

## Choosing

- New brand, no mark: the symbol is model-made from the idea sentence,
  then made a vector master on a grid; the letters are code, the Arabic
  wordmark in the same pass, only for the client's own Arabic
  name. Not a Latin mark with Arabic
  typed beside it.
- Existing poor file: rebuild the mark in vector from the client's
  best artwork. Not auto-trace: it is for our own generated symbol only,
  and on a client's mark leaves wobble that fails at 16 px.
- Printed on one colour or stamped: a one-colour variant drawn on
  purpose. Not a greyscale conversion.
- A client who prints spot colour: record the nearest Pantone
  reference ("confirm on the swatch book") against the printer's
  proof. Not on-screen matches (see print basics).
- Registrability worry: the client's adviser checks; the file claims
  nothing.

## More traps

- A hairline stroke in the master disappears at 16 px and in
  embroidery; thicken for the small cut.
- A gradient in the primary mark that the one-colour version cannot
  hold; test the fallback before signing off.
- Clear space measured from a letter that changes in the Arabic
  lockup; take the unit from a shape both share.
