# From a desktop composition to a phone composition

Use when a design exists at 1440 px and must work at 360 px, or when a
phone page feels like a squeezed desktop page.

Map: the method from "Method"; component changes from "Patterns"; what to
cut from "Cut"; checks from "Checks".

Verified: 2026-12-13

## Method

Do not scale down. Re-compose from the task:

1. Write the one job of the page ("book a first visit"), then the
   second. The phone page shows those two first.
2. Stack to one column in reading order: media, heading, price, action,
   proof, detail. Check the order reads the same in RTL.
3. Re-set sizes from the scale ([scales](../type/type-scales.md)): body
   16, h1 30 to 36, h2 24; spacing from the scale (page margin 16).
4. Move the main action to the thumb zone ([thumb zones](
   thumb-zones-and-targets.md)): a fixed bottom bar of 56 to 64 px.
5. Replace hover with tap; replace side-by-side with accordion or
   swipeable row; replace wide tables with cards.
6. Cut, then test at 320, 360, 390, 430 px.

## Patterns

- Header: logo, language switch (two-language sites), menu button (44 px); the
  menu opens a full-height sheet with large rows (56 px); the action stays
  visible.
- Hero: image 4:5 or 1:1 above, or behind with a scrim; a short heading
  (aim 2 to 4 words; a signed or approved headline stands); one button.
  Not three buttons.
- 3 or 4 column features: one column of 2 or 3 short items, or a
  horizontal scroll row with the next card peeking by 24 px.
- Pricing tables: one plan per card, the recommended first; compare on
  tap.
- Data tables: row as a card with label and value pairs; or sticky first
  column and horizontal scroll with a visible edge shadow [S7].
- Sidebars: move above or below the main content, or into a sheet.
- Footers: accordions for link groups; keep phone, WhatsApp and address
  as large rows.
- Mega menus: a list that drills into a list. Keep depth at two.
- Image galleries: 2 columns of tiles, tap to open full width.
- Forms: one column, 48 px fields ([forms](forms-and-keyboards.md)).

## Cut

Per screen, a phone shows about a third of the desktop content in the
first view. Cut or defer: secondary links, duplicate calls to action,
decoration that repeats a message, auto-playing carousels, pop-ups on
entry, text that restates the heading. Do not cut the price, the
opening hours, the phone number or the proof (reviews, licences) a UAE
buyer looks for before trusting a local business. [judgment]

## Checks

- At 360 px: no horizontal scroll, no text under 14 px except legal
  lines, every target 44 px, main action visible without scrolling.
- At 320 px: nothing is lost [S7].
- Text enlarged to 200 per cent still works [S6].
- One-hand pass: complete the main task using only the lower two thirds
  of the screen.
- Throttled phone run from automated review (
  `../../../docs/standards/automated-review.md`) passes.

## Choosing

- Re-compose or reflow: re-compose (new order, new patterns) for a
  conversion page with a clear job; reflow (same order, one column)
  for an article or a document page, where the reading order is the
  design.
- Table pattern: a card per row when the user compares nothing
  across rows; a sticky first column with a horizontal scroll and a
  visible edge shadow when columns must be compared.
- Menu pattern: a sheet of large rows for up to eight items; a drill-in
  list for more; never a hover mega menu.
- Carousel or stacked cards: stacked cards for anything the buyer must
  see; a peeking row for browsable extras (gallery, related items).
- How much to cut: cut repeats and decoration; keep price, hours,
  phone and proof (reviews, licences) that a UAE buyer looks for.
- Test widths: 320, 360, 390 and 430 px; 320 is the floor where
  nothing may be lost [S6].

Traps: scaling the desktop layout down; hiding the phone number to make
room for a banner; a desktop hero image left unsized so it dominates
the first screen; RTL order not re-checked after re-stacking.
