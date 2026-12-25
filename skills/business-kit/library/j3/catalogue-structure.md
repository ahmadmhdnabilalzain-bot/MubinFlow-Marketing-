# Framework: catalogue and lookbook structure

Verified: 2026-12-14

## When to use

A client with many products or services wants a printed or PDF
catalogue, lookbook, price list or line sheet. Profiles and brochures
stay in [brochure library](../../frameworks/brochure-library.md); this
file is for any book whose reader looks things up.

## Rule: the reader's lookup decides the structure

1. Find how the buyer searches: by category, by use, by room, by
   price band, by code. Order the book that way, with one index at the
   back for the other routes. Done when the contents page matches the
   buyer's first question.
2. Fix one product cell, then repeat it. A cell is image, name, code,
   short line, price or "price on request", variant marks. The same
   cell everywhere is what lets a reader scan [judgment].
3. Pages are a multiple of 4 for a stitched book; perfect-bound books
   follow the printer's signature (see
   [imposition](../f2/imposition.md)). Cover and back are counted.
4. Prices live in a separate sheet or table when they change often, so
   the book survives a price change [judgment].

Run here: `doc-checks.mjs pages 50 6 --front 2 --back 2` gave 9 body
pages, 13 in all, 16 to print, 3 blank. The same range at 8 per page
(`pages 64 8 --front 2 --back 2`) gave exactly 12 with no blanks:
choose the cell count to land on a multiple of 4 before the grid is
final.

## Starting points [judgment]

- Grid: 2 by 3 cells on A4 for products that need a picture; 3 by 4
  for codes and small items; 1 by 2 for hero products with a spec.
- Product image: one clean cut-out or one set shot, never mixed in a
  row. Image ppi from [image rules](image-rules.md).
- Code and price set in a tabular-figure font so columns align.
- A section opener per category with a full-width image and the
  category's count of items.
- Index: code order and name order, page numbers as live links in PDF.

## When to depart

- Fewer than 12 items: not a catalogue; use a brochure with a price
  table.
- Prices change monthly: loose price sheet inside the back cover, or
  a QR to the client's live page. A code printed in a book must be
  tested on the real paper (see [QR](../../playbooks/make-the-vcard-and-qr.md)).
- Fashion or furniture: a lookbook, with fewer, larger pictures and
  a stock list at the back.

## Arabic and bilingual

Ask whether the book is one bilingual book or two editions (see
[bilingual](../../playbooks/set-the-bilingual-editions.md)). In a
bilingual cell, the Arabic line sits first in the reading direction
of its edition [S7904, a government rule shown as an example only].
Product codes stay in Western digits and Latin letters in both.

## Trap

A cell designed with a three-word name breaks on a twelve-word name
and an Arabic name that runs longer. Test the cell with the longest
real name, in each chosen language, before laying out the book.

## Choosing

- Wholesale buyers who order by code: line sheet, 1 by 4 grid, code
  first, price table. Not a lookbook: pictures take the room that
  codes need.
- A showroom's walk-in public: lookbook plus stock list. Not a code
  grid: nobody asks for a code.
- A trade fair giveaway: 8 to 12 page stitched catalogue. Not a
  perfect-bound book: weight and cost.
- A price that changes weekly: PDF with a live link, print only the
  stable part. Not a printed price in every cell.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

Sharjah tile importer "Rimal Surfaces" has 140 tiles in 6 ranges. Buyers
(contractors) ask by room and finish. Order: range, then room use,
index by code. Cell 3 by 4 on A4 gives 12 per page, 140 / 12 = 12
body pages; 2 cover pages and 2 for index make 16, a multiple of 4.
Prices sit in a one-page table that the client reissues quarterly.
