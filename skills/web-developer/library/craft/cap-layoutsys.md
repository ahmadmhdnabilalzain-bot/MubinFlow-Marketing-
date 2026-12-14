# Layout and visual systems: bento, rhyme, optical

Verified: 2026-12-14

Lab: `lab/cap-layoutsys/` (Vite; pages `1-bento`, `2-rhyme`,
`3-optical`; each takes `?lang=ar`). Shots in its `shots/` at 1440 and
375, English and Arabic. Technique only; nothing copied. [S39520]
[S39521][S39522]

## What the references do

- Pitch: one hue in tints, cards of mixed spans, big radii, one large
  card beside several small ones. [S39520]
- Teenage Engineering: four columns of square tiles, hairline gaps,
  a single 2 by 2 tile to close, one material throughout. [S39521]
- Netlify: copy and screen alternate sides inside one big panel; a
  three-tile stat strip; two-up call cards. [S39522]
- Stripe Press was refused by the capture tool: no evidence. [S39523]
- Shared: every tile has a reason for its span; the grid is strict,
  the content is not. No section repeats the one before.

## 1. Bento that is not a template

Four patterns, four grids. Use one per section, never two alike.

### A. Named areas (hero bento)

```css
.areas { display: grid; gap: var(--gap);
  grid-template-columns: repeat(8, 1fr);
  grid-template-areas:
    'hero hero hero hero stat stat art art'
    'hero hero hero hero quote quote art art'
    'chip chip log log quote quote art art'; }
.hero { grid-area: hero; }
@media (max-width: 760px) { .areas { grid-template-columns: 1fr 1fr;
  grid-template-areas: 'hero hero' 'stat art' 'quote art'
    'chip log'; } }
```

Every named area must be a rectangle: an L shape voids the whole
property and all items fall into one cell (hit in the lab). Remap the
areas on phones, do not let them reflow.

### B. Dense auto-flow

`grid-auto-flow: dense` with `repeat(6, 1fr)` and `grid-auto-rows:
8.2rem`; tiles take `span 2`, `span 3`, `row span 2`. Check the last
row: the spans must sum to the column count or a hole shows at the
end (the lab fixed one by widening the last tile). Dense reorders
visually only; keep source order meaningful for readers and tab order.

### C. Subgrid, aligned card insides

```css
.rows { display: grid; grid-template-columns: repeat(3, 1fr);
  row-gap: .7rem; }
.sg { display: grid; grid-row: span 4; grid-template-rows: subgrid; }
.sg h3 { align-self: end; }  .sg .btn { align-self: end; }
```

Figure, title, copy and button each own a shared row, so a long
paragraph in one card pushes its neighbours' buttons level. On one
column the same markup still works (each card spans its own rows).

### D. Container queries, module re-lays by its own width

```css
.slot { container: slot / inline-size; }
@container slot (min-width: 44rem) { .mod { grid-template-columns:
  1.1fr 1fr; } .mod .fig { clip-path: var(--clip-arch); } }
@container slot (max-width: 26rem) { .mod { grid-template-columns:
  auto 1fr; } .mod p, .mod .btn { display: none; } }
```

Same markup in 1341, 775, 548 and 204 px slots gives a split row,
a smaller split row, a stack and a compact chip. Size type with `cqi`
(`clamp(1.2rem, 4cqi, 2.3rem)`) so it follows the slot. A debug badge
(`ResizeObserver` writing `data-w`, shown by `::after`) makes the rule
testable by eye. Never use `container-type: size` on a slot whose
height comes from content.

Never-a-template rules used: change the ground colour per section;
mix flat colour, art and type-only tiles; one shaped tile (arch or
bite) per grid; no two grids share a column count and gap pattern.

Subgrid is not three equal cards. The lab runs it on 12 columns with
spans 3, 5 and 4, three grounds (paper, clay, ink), three figure
shapes (arch, rectangle, sun) and one tab-radius card. The shared rows
still align the buttons. Give the figure row a fixed minimum height
(`min-block-size: 13rem`) and position the image absolutely, or the
tallest image sets every row.

## 2. Visual rhyming from the mark

Draw the mark once (`src/mark.js`: an arch with a sun). Name its
parts and make each a token:

```css
--r-arch: 50% 50% 0 0 / 38% 38% 0 0;   /* the arch */
--r-tab:  1.6rem 1.6rem .3rem .3rem;   /* arch lean: buttons, chips */
--clip-arch: inset(0 round var(--r-arch));
--clip-sun:  circle(50%);
--clip-bite: url(#clip-bite);          /* objectBoundingBox clipPath */
```

| Part of the page | Reads the token |
|---|---|
| Hero image, product shot | `--clip-arch` |
| Avatar, badge, step number | `--clip-sun` |
| One card per grid | `--clip-bite` |
| Buttons, chips, tags | `--r-tab` |
| Section divider | arch path as repeated `mask` |
| List bullets | the arch at .7 by .9rem |

`inset(0 round ...)` takes the same radius syntax as `border-radius`,
so the image mask and the button radius come from one number. Define
SVG clip paths in `objectBoundingBox` units so they scale to any box.
The divider is a mask (`mask: url(data:...) 0 100% / 2.2rem 100%
repeat-x`) so its colour is a variable. Test: cover the logo; the page
should still read as the same brand. Keep one rule: a shape appears at
most once per component, or the page turns into a pattern.

## 3. Optical alignment

Left is raw, right is tuned (`3-optical.html`).

| Problem | Fix |
|---|---|
| Headline strands one word | `text-wrap: balance` on h1 to h3 |
| Paragraph ends on a short word | `text-wrap: pretty` on body copy |
| Opening quote pushes text in | `text-indent: -.42em` on the quote |
| Big letters sit inside the edge | `::first-letter` margin -.045em |
| Play triangle looks off centre | `translate: 8% 0` on the glyph |
| Arrow beside label sits high | flex centre, `translate: 0 .03em` |
| One leading and tracking for all | size, tracking, leading per role |

Context table used (Latin): label .78rem caps +.16em tracking; display
leading .95, tracking -.03em; body leading 1.65, tracking 0.

`hanging-punctuation` is not in Chromium; the negative indent works
everywhere and mirrors because indent is inline-start. Per-glyph offsets
depend on the font: measure the side bearing of the first letter
against the dotted column edge and keep a short table per face
(Fraunces: T about -.045em; others near 0). Hang only a mark that
opens the block, never one inside a line.

## Never-list rules for this capability (LEDGER 4ix)

Every demo page, chrome included, meets the owner's never list.

- Grounds: grain and tonal light on every section and card. One tiny
  `noise.svg` (feTurbulence) as a `::after` at 7 to 14 percent, plus a
  corner radial highlight in `::before`. Use `multiply` on light
  grounds and `screen` on dark ones. Flat colour only as a deliberate
  contrast beat.
- First paint: `.enter` rises 1.4rem and fades, staggered by `--i`
  (90 ms steps). Transform and opacity only.
- Scroll: `animation-timeline: view()` with `animation-range: entry 0%
  entry 55%` runs a `reveal` keyframe on tiles: translate, scale .97,
  opacity, and a `clip-path: inset(14% 6% 0 6% round var(--r-card))`
  that opens. Tiles that already carry a clip-path (arch, bite) use the
  lite keyframe without clip-path, or the two clip-paths fight.
- Gate it twice: `@media (prefers-reduced-motion: no-preference)` and
  `@supports (animation-timeline: view())`. Outside both, the page is
  the finished composition (checked: reduce gives opacity 1, no
  transform, no animation on a below-the-fold tile).
- `html.still` (from `?still=1`) cancels every animation so full-page
  stills show the end state; the shoot script also takes a four-frame
  filmstrip with motion on (`FILM=1`).
- Comparisons are not boxed: a heading column, a hairline above each
  row and one vertical rule between before and after. No card, no
  shadow, no repeated rounded wrapper.
- Frame variety: one section full-bleed, one offset by a wide start
  gutter, the rest normal; never every section in one centred wrapper.
- Never animate width, height, top, left, margin or padding. Hover is
  a transform lift; nothing here fades colour or opacity alone.

## Arabic and 375

- `?lang=ar` sets `dir="rtl"`; every rule above uses logical
  properties, so grids, tiles, guides and hanging indents mirror free.
- Arabic never gets letter-spacing (it breaks joining) or caps:
  `:root[dir='rtl'] * { letter-spacing: 0 }` and drop the label caps.
  Display leading 1.15, not .95: Arabic ascenders and marks clip.
- Hang `«` with `text-indent: -.5em`; arrow icons mirror with
  `scaleX(-1)`; the play triangle does not.
- Arabic strings run about 10 percent shorter than English in tiles
  but taller in line height: check card heights after switching.
- 375: areas remap to two columns, dense drops to two columns with
  `w3` spans clamped to 2, subgrid to one column, and container
  slots to full width so the cards stack, shrink to a chip only at
  204 px. Optical pairs stack before and after.

## Reduced motion and low tier

Motion is the entrance, the scroll reveal and a 350 ms hover lift, all
inside `prefers-reduced-motion: no-preference`. Reduced motion, or a
browser without scroll timelines, shows the finished, grained page.
JS only sets strings, inserts the mark, tags grounds and the debug
badge: with scripts off the grid and shapes remain, only the grain and
entrance tagging are lost.

## Pitfalls hit

- A non-rectangular `grid-template-areas` drops all placement.
- A flex child `.btn` stretches in a column card: `align-self:
  flex-start`.
- Dark section colour leaks into light cards: set `color` on every
  tile colour class.
- `.shape-row` with wrap pushed the third mask under the first:
  use `flex: 1 1 0` and a max width.
- Image mask needs its own aspect ratio: a 3:4 box clips the sun
  into an egg; give the sun `aspect-ratio: 1`.

## Honest verdict against the references

Bento: near Pitch for variety and radius discipline, but flatter:
the references carry real product screens and photography in the
tiles, ours hold drawn SVG. Teenage Engineering's lit relief material
is not attempted here (see the 3D recipes). Rhyme and optical: no
reference showed these as visible traits; the proof is the
before and after pair, not a match to a site.
