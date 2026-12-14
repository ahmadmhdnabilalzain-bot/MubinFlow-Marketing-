# Long documents: books, reports, brochures and imposition

Verified: 2026-12-13

When you need X, read from the line of Y:
- Setting up the file: "Set-up".
- Styles, masters and navigation: "Structure".
- Page count, binding and imposition: "Pagination and binding".
- Which tool: "Choosing".

## When to use

Use for anything over eight pages: reports, catalogues, company
profiles, books, menus, manuals. The two-to-eight page piece is
`playbooks/piece-with-pages.md`; the example is
`examples/brochure-24-page.md`; press files are
`playbooks/prepare-print-files.md`.

## Set-up

1. Page size and bleed from the printer: A4, A5, A3, or custom, with
   3 mm bleed on every side as a start (ask the printer) [judgment].
   Scribus 1.6.1 was run here with a 210 x 297 mm page and 3 mm
   bleeds; the exported PDF measured 612.28 x 858.90 pt, which is
   216 x 303 mm: page plus bleed [S5126].
2. Facing pages and binding: set inner margins wider than outer for
   perfect binding (about 5 mm more) [judgment].
3. Grid: columns and baseline (`grids.md`).
4. Colour: one document colour mode (sRGB for screen, a CMYK profile
   for press, chosen with the printer) (`print.md`).
5. Master pages: page numbers, running heads, margin guides, a
   different first-page master. Done when no page number is typed by
   hand.

## Structure

- Styles: paragraph (body, heading 1 to 3, caption, quote, table
  text, list), character (emphasis, link), object (picture frame,
  box). A change in a style updates every use.
- Rule: no local overrides. A style with a plus sign in the panel
  has an override; clear it or fold it into a new style.
- Hierarchy: at most three heading levels; each differs by size and
  weight by at least a 1.25 ratio [judgment] (`type.md`).
- Navigation: contents page generated from heading styles, running
  head with the chapter, page numbers, cross-references that update.
- Tables and figures: numbered, captioned, referred to in text.
- Footnotes and endnotes in a style; links in print as full text.
- Widows and orphans: no single line at a column top or bottom;
  hyphenation off for headings, on for body with 3 consecutive
  lines maximum [judgment].
- Bilingual: two columns on one page or two mirrored books; keep
  figure and table numbers the same in both (`playbooks/bilingual.md`).
- Accessible PDF: tags, reading order, alt text, document title and
  language; check with a PDF checker (`accessibility.md`).

## Pagination and binding

- A signature is a folded sheet; a saddle-stitched booklet has pages
  in multiples of 4 (24, 28, 32); perfect-bound books in multiples of
  8 or 16 to fit the press sheet (ask the printer) [judgment].
- Page count for a booklet of N pages, N a multiple of 4: sheets =
  N / 4 when printed on folded sheets, front and back.
- Creep: in a thick saddle-stitched booklet inner pages push out
  at the trim; allow for it (the printer's imposition software
  corrects; ask) [judgment].
- Imposition: do not impose yourself; send reader spreads or single
  pages with bleed, unless the printer asks for imposed pages.
- Arabic and right-to-left books bind on the right; page one is on
  the right as you open; the printer must know it.
- Cover: spine width = pages x paper thickness; get the figure from
  the printer's stock (`print.md`), not from a formula.

## Choosing

- 8 to 32 page brochure, text and pictures: InDesign (paid, owner) or
  Scribus for a free route. Scribus is steadier than a design tool
  for long documents but needs more set-up [judgment].
- Report with charts: build charts as vector (SVG or PDF), place them
  linked, not pasted.
- Data-heavy manual: write in Markdown or HTML and render with a
  print stylesheet; a design tool is the wrong tool for 200 pages
  of tables [judgment].
- A short two-language menu: one document with two master pages.

## Checks

- Trap: a late text change that reflows the whole book; lock styles
  and masters first, and keep chapters as separate files.
- Preflight: fonts embedded, images at 300 ppi at size (150 ppi for
  large format), bleed present, no RGB images in a CMYK job unless
  the printer converts (`prepare-print-files.md`).
- Read the PDF from the first page to the last at 100% once.
- Proof: a printed proof on the final stock before the run
  (`packaging-and-finishing.md`).
