# Widths and dimensions: one reference table

Use when you need a number for a screen, a column, a component or an
image, and want it in one place. Reasons and methods are in the linked
files; this file holds the numbers.

Map: phone viewports from "Phones and tablets"; page widths from "Page
and component widths"; images from "Image dimensions"; choice from
"Choosing".

Verified: 2026-12-14

## Phones and tablets

CSS viewport sizes as shipped in the device list of Playwright 1.63.0,
read here on 2026-12-14 (portrait; iPhone heights exclude browser bars,
so a real screen is taller):

| device            | width x height | scale |
|-------------------|----------------|-------|
| iPhone SE         | 320 x 568      | 2     |
| Galaxy S9+        | 320 x 658      | 4.5   |
| Galaxy S5 / S8    | 360 x 640 / 740| 3     |
| Galaxy S24        | 360 x 780      | 3     |
| iPhone 12 to 14   | 390 x 664      | 3     |
| iPhone 14 Pro, 15 | 393 x 660      | 3     |
| Pixel 7           | 412 x 839      | 2.625 |
| iPhone Pro Max    | 428 to 430     | 3     |
| iPad Mini         | 768 x 1024     | 2     |
| iPad Pro 11       | 834 x 1194     | 2     |

Use these as test widths: 320, 360, 390, 430, 768, 834, 1024; the
release check covers 320, 390, 768, 1024, 1440, 1920 and a phone held
sideways. The pack's design widths are 360 and 1440
([breakpoints](breakpoints-and-containers.md)). The list is a snapshot
of one library, not a market share; which phones a client's UAE audience
holds comes from their own analytics. [judgment]

Android's own classes, read 2026-12-14 [S17800]: compact below 600 dp
(99.96 percent of phones in portrait), medium 600 to 839, expanded 840
to 1199, large 1200 to 1599, extra large 1600 and up. A phone in
portrait is always compact, so 320 to 430 needs no further split.

## Page and component widths

| item                  | width (CSS px)           | file |
|-----------------------|--------------------------|------|
| page container        | max 1200; wide 1440      | grids |
| reading column        | 65ch, about 640 to 720   | measure |
| text-heavy page       | 1020                     | grids |
| form column           | 384 to 512 (24 to 32 rem)| forms |
| modal, form           | 480; content 640         | modals |
| card, minimum         | 256 (16 rem); tile 160   | grids |
| phone page margin     | 16; tablet 24; desktop 32| spacing |
| tap target            | 44 (48 icon-only); min 24| thumb |
| nav bar height        | 56 phone; 64 desktop     | navigation |
| bottom tab bar        | 56 plus safe area        | safe areas |

Nav bar and tab bar heights are judgment values; check them against the
safe-area file.

## Image dimensions

Rule: ship the width in CSS pixels times 2 for sharp screens, and a
smaller set for the rest; 3x adds bytes for little gain. [judgment]
The browser picks from `srcset` (w widths) by the first true condition
in `sizes`, so write `sizes` for the real slot [S17801].
Computed here for a full-width image:

| slot                 | CSS width | 1x   | 2x   |
|----------------------|-----------|------|------|
| phone, full width    | 358       | 358  | 716  |
| tablet, half page    | 352       | 352  | 704  |
| desktop, container   | 1200      | 1200 | 2400 |
| desktop, 4-up card   | 272       | 272  | 544  |

Common `srcset` widths: 480, 800, 1200, 1600, 2400. Reserve the box with
`aspect-ratio` and `width` and `height` so nothing shifts [S17802]
([grids](grids-and-widths.md)). Hero ratio on a phone is 4:5 or 1:1.

## Choosing

- Test widths: for a new site or a release, the release set above; a gate
  may run a subset such as 390 and 1440.
- Container 1200 against 1440 against 1020: brand site 1200; photographic
  or creative lead 1440; forms and text 1020. Beyond 1440 stop growing.
- Image set: 3 widths (480, 800, 1200) for a text site; 5 widths for a
  photographic one; one file for an icon (SVG).
- Full-height hero: `100dvh` follows the browser bars, `100svh` is the
  safe minimum; plain `vh` equals `lvh` and can sit under the bars
  [S17802].
- If a number here clashes with a client's design system, theirs wins and
  the file says so.
