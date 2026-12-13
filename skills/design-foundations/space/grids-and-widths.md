# Grids, columns and content widths

Use when laying out a page, sizing a content column, or deciding how
many columns a card grid uses.

Map: column grids from "Columns"; widths from "Widths"; card grids from
"Card grids"; ratios from "Ratios"; RTL from the last section.

Verified: 2026-12-13

## Columns

- 4 columns below 768 px, 8 from 768 to 1023 px, 12 from 1024 px.
- Margins and gutters: 16 px at 4 columns, 24 px at 8, 32 px at 12.
  [judgment]
- Column span rules: a text block spans 6 to 8 of 12 columns; a card
  3 to 4 of 12 (3 or 4 cards a row); a feature image 5 to 7.
- Do not centre everything: set one strong left (start) axis, and align
  headings, text and the first button to it.

Built and run (390 and 1280 px): a grid of `repeat(4, 1fr)` at 390
read 4 columns at 16 px gutters, and two `span 4` blocks wrapped to two
rows on the phone and sat side by side at 1280 in an RTL page, the first
at the right.

```css
.grid { display: grid; gap: var(--gutter);
  grid-template-columns: repeat(4, 1fr); }
@media (min-width: 768px)  { .grid { grid-template-columns: repeat(8, 1fr); } }
@media (min-width: 1024px) { .grid { grid-template-columns: repeat(12, 1fr); } }
```

## Widths

- Page container: `max-inline-size: 1200px`; wide sections (full-bleed
  media) 1440 px; beyond that centre and stop growing. [judgment]
- Reading column: `65ch`, about 640 to 720 px at 16 to 18 px; never
  wider than 90 characters [S34].
- Form column: 24 rem (384 px) to 32 rem. Long forms stay one column;
  put only short related fields side by side (day, month, year).
- Narrow service layouts: GOV.UK's default maximum page width is 1020 px
  [S53].
- Modal: 480 px for a form, 640 px for content, full width on phones.
- Always `max-inline-size` and `inline-size: 100%` for media. Never a
  fixed `width` above 320 px: content must reflow at 320 CSS px with no
  two-direction scrolling [S7].

## Card grids

Auto-fit grids need no breakpoints: [S16]

```css
.cards { display: grid; gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); }
```

Built and run: at 390 px a card was 358 px wide in one column; at 1280
px (1200 px container) the grid made four tracks of 272 px. The
`min(100%, 16rem)` stops overflow below 256 px.

- Minimum card width: 256 px (16rem) for text cards; 160 px for image
  tiles in a two-column phone grid.
- Equal-height rows: grid does it; do not set heights.
- Empty last row: accept it; `auto-fit` stretches the last cards and
  hurts a catalogue, so prefer `auto-fill`.

## Ratios

Reserve every image box with `aspect-ratio` so nothing shifts [S79]:
16:9 video and wide hero; 4:3 product and card; 1:1 avatars and
tiles; 4:5 portrait cards; 3:2 photography. Phone hero: 4:5 or 1:1, never
16:9 cropped to a thin strip. [judgment]

## Right to left

Write `grid-column`, `margin-inline` and `inset-inline` so the grid
flips with `dir="rtl"` without a second stylesheet [S21]. Do not flip
images of products, maps or logos; flip direction-bearing icons (see
[mirroring](rtl-mirroring.md)).
