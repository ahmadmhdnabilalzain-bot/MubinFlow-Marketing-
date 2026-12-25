# Framework: responsive logo families and their breakpoints

Verified: 2026-12-14

## When to use

Use it after the route is signed, to write the family of forms and the
rule for which form shows at which width. The idea that a logo
reduces as the space shrinks goes back to the responsive logos
experiment [S8206]; the pack's
[logo system](../../frameworks/logo-system.md) names the forms, and
[marks that scale](../../frameworks/marks-that-scale.md) sets the
minimum sizes. This file sets the steps between them.

## Rule

A step down is a redraw, not a scale: each step drops or opens one
thing and keeps the others, and the step list is written. Five
forms cover most jobs: primary, stacked, compact, symbol, optical
small. The form follows the space it must fill, by width in pixels
or millimetres, with a stated trigger.

## Starting point (breakpoints, then test)

Starting widths on screen [judgment]; the size test sheet decides:

- 240 px and wider: primary lockup (symbol and both names).
- 120 to 239 px: stacked lockup if the slot is square; compact
  otherwise.
- 65 to 119 px: compact (symbol and the short name, or a wordmark
  alone).
- 33 to 64 px: symbol only.
- 32 px and under: optical small form, redrawn.

`scripts/logo-checks.mjs ladder <width> [--square]` returns the form
for a width; the table above is the rule it encodes.

## Step list for every step down

Write one line each, so a reviewer can repeat it:

1. Primary to stacked: stack the two names; keep symbol.
2. Stacked to compact: drop the tagline; keep the symbol and both
   names, or the symbol alone if both cannot fit.
3. Compact to symbol: drop all text; the symbol must stand alone
   (test with the name hidden).
4. Symbol to optical small: thicken strokes, open counters, drop
   detail, raise contrast; the relation of big and small is a list
   (what thickened, what dropped, what opened).

## Build in SVG

Hold forms as `<symbol>` elements in one sprite, each with its own
viewBox, and instantiate them with `<use>` [S8205]; a symbol is a
template that is not rendered directly [S8220]. The page chooses the
form by width with its own media query or container rule; a logo
shipped as an image cannot pick its form, so the page must. Name
each file by form: `logo-primary.svg`, `logo-compact.svg`.

## Icon boxes

Android adaptive layers are 108 x 108 dp; a logo is at least 48 dp
and at most 66 dp, as only the inner 66 dp shows in the mask [S8203];
the favicon set and a 180 x 180 px touch icon are in
[S8204]. Check with `logo-checks.mjs safezone <dp>`.

## When to depart

- A name too long for compact: use a monogram form
  ([monograms](../../frameworks/monograms.md)).
- A mark that only works with its name: its symbol form is a
  drawn monogram, not a crop.
- Print: sizes in millimetres, not pixels; use the print minimums.

## Trap

Scaling down and calling it a small form. Another: the compact
form that drops the Arabic, so half the audience sees no name:
if both names cannot fit, the form is symbol only, and the Arabic
name stays in the page text. Another: the symbol alone used before
it is known; wait until the primary has been seen.

## Choosing

- Three forms (primary, symbol, small): fits a small business with
  a short name.
- Five forms: fits a brand with a long name or an app; the standard.
- Seven or more (animated, one-colour, reversed): fits a large brand
  with signage and motion; why not five: each extra form is upkeep.
- Single static mark: fits a one-use stamp; does not fit anything on a
  phone.

## Worked example (invented)

Mirsaal. Primary at 300 px: symbol plus م wordmark and Latin
name. Stacked at 160 px. Compact at 100 px: symbol and Arabic name.
Symbol at 48 px. Optical small at 24 px: tail thickened, notch
opened. Android: 60 dp inside the 66 dp zone. Run here: ladder 24 gave
optical-small; safezone 60 fitted. Sources S8203, S8205, S8206.
