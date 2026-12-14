# Navigation, cards and tables

Use when designing menus, headers, tabs, breadcrumbs, cards, lists and
data tables.

Map: navigation from "Navigation"; cards from "Cards"; lists from
"Lists"; tables from "Tables".

Verified: 2026-12-14. Read today: Miller's Law (7 plus or minus 2 as working
memory, not a design target) [S48], Jakob's Law [S47]; MDN hover media feature
[S77] and scroll-padding [S81]; WCAG non-text contrast [S8].

## Navigation

- 5 to 7 top-level items in a site header; more means the structure is
  wrong, not that the menu needs more room. [judgment] Miller's law
  (7 plus or minus 2) is a rough limit for working memory, not a design
  target [S48].
- Names are the words the visitor uses, not internal terms; the current
  page is marked by weight and an underline or bar, not colour alone [S8].
- Familiar patterns win: logo at the start edge links home; search and
  cart at the end edge; users expect sites to work like the others
  they know [S47].
- Phone: the menu button 44 px, sheet rows 56 px, the language switch
  inside the sheet and in the footer.
- Desktop: show the nav links from 1024 px; a sticky header of 64 to 72
  px that shrinks to 56 px. Add `scroll-padding-block-start` equal to the
  sticky height so anchors and focus are not hidden [S81][S9].
- Tabs: 2 to 5 labels, 44 px high, the selected tab with a 2 to 3 px
  bar; scroll with an edge fade when more.
- Breadcrumbs for sites deeper than two levels; the last item is the
  current page, not a link.
- Dropdown menus: open on click and keyboard (Enter, Space, Escape to
  close, arrows to move); hover alone fails on touch [S77].
- Footer: contact, hours, address, legal and language; repeat the main
  action.

## Cards

- A card is a link or a container, not both without care: one primary
  target per card (the whole card or its title) and no nested links.
- Content order: image (ratio 4:3 or 1:1), eyebrow, title (18 to 20 px,
  max 2 lines), one line of meta, price or action. Padding 16 px phone,
  24 desktop.
- Radius 12 px; border 1 px or a soft shadow, not both heavy.
- Consistent heights through the grid, never fixed heights on text.
- Hover: lift 2 to 4 px or shade the border (fine pointer only [S77]);
  keep it under 200 ms.
- Image cards need a text-safe scrim at 4.5:1 for overlaid text.

## Lists

- Row: 56 px for a two-line item on phones, 48 px for one line; whole
  row is the target; a chevron at the end edge (flips in RTL).
- Dividers 1 px at low contrast, or space only.
- Selection: a checkbox at the start edge and an action bar when any
  row is selected.
- Show 10 to 25 items a page, or load on scroll with a clear end.
  [judgment]

## Tables

- Use a table for comparison across columns; not for layout.
- Header row sticky, `th scope`, units in the header, column text
  aligned to start and numbers to end with tabular figures [S25].
- Row height 48 px comfortable, 40 default, 32 compact; zebra stripes or
  1 px row lines, not both.
- Phones: turn rows into label and value cards, or keep the table and
  scroll horizontally with a sticky first column and a visible edge cue
  [S7].
- Sorting arrows are buttons with names; the sort state is in text for a
  screen reader.
- Empty and loading rows: see [states](modals-and-states.md).

## Choosing

- Top bar with items: fits 5 to 7 destinations on desktop. A menu
  button that opens a sheet fits phones.
- Bottom tabs: fit an app with 3 to 5 daily sections ([thumb zones](
  ../phone/thumb-zones-and-targets.md)). Does not fit a content site.
- Cards against rows: cards fit mixed media and browsing; rows fit
  scanning, comparing and sorting. For more than about 20 items,
  choose rows with filters.
- Table against cards on phones: a table fits columns the user
  compares; below 640 px turn each row into a stacked block with its
  labels, or keep the first column fixed with horizontal scroll on a
  clearly marked area. Never shrink text under 14 px to fit.
- Pagination against infinite scroll: pagination fits goals and
  footers; infinite scroll fits a feed with no end goal. Add a "load
  more" button as the safe middle.

Traps: a whole card as a link with a second link inside it; a table
with no header row marked; a sticky header that eats 25 per cent of a
landscape phone.
