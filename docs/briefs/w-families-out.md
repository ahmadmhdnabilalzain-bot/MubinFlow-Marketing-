# W-FAMILIES-OUT: finding, not yet a brief

Status: held. The lead writes a fresh brief once social has its clean
pool. No worker starts from this note.

## The ruling it serves

The 16 template families go wholly, code and their own tests (4tj).
The tests that refuse a family stay for ever. Text fitting and sizes
are kept as plain helpers with no look.

## Why it is not a plain delete

Two live uses still lay work out with a family.

1. Still posts: `packages/piece-make/src/social.ts` (`laidSocial`,
   called from `stills.ts`) uses `marketingFamilyOf`,
   `marketingPickFamily` and `marketingRenderSet`.
2. Designs with no designer seat: `tools/lib/social-design.mjs`
   (`makeDesign`, with sizes, variants and loop) and
   `tools/lib/social-carousel.mjs` (`drawCarousel`). Called from
   `social-order-design.mjs` and `social-order-seams.mjs`.
   `social-design-spec.mjs` also reads the family list and the held
   list.

## What the unit has to do

Move both onto the designer's own design document
(`packages/social-templates/src/doc`), then delete.

## What goes

In `packages/social-templates/src`: `families/`, `pick.ts`, `set.ts`,
`trend.ts` (once `realNameIn` has moved), `renderSlide` in
`render.ts`, the family page in `page.ts` (not `fill`), and what only
those use. Their tests go with them. `social-carousel.mjs` and the
family path of `social-design.mjs` go too.

## What stays

- `doc/` whole.
- `colour`, `fit`, `fonts`, `runs`, `svg-guard`, `tag`, `types`.
- `launch` and `chromiumReady` (`render.ts`); `drawn.ts`.
- `reflow.ts` and `reflow-css.ts`, with `fill` from `page.ts`.
- `realNameIn`: a trend post still never names a real person.
- Every test that refuses a family.
