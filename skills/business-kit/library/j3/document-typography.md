# Framework: document type scale, spacing and tables

Verified: 2026-12-14

## When to use

A letterhead, a slide or the usage guide of more than one page.
Type choice and fonts live in
[design-foundations](../../../design-foundations/SKILL.md); Arabic
setting in [Arabic setting](../../frameworks/arabic-setting-and-kashida.md).
This file holds the system a document needs: scale, measure, leading,
tables.

## Rule: five sizes, one measure, one leading

1. Body size first: print 10 to 12 pt; the web 15 to 25 px [S7909].
   Eyes judge, not the number: two fonts at one point size differ in
   look [S7909].
2. Scale from the body by one ratio (1.2 for dense documents, 1.25 to
   1.333 for display-led ones) and use at most five steps.
   Run here: `doc-checks.mjs scale 10 1.25 --up 4 --down 2` gave 6.4,
   8, 10, 12.5, 15.6, 19.5, 24.4 pt; the 6.4 step is too small for text
   and is a footnote limit only.
3. Line length 45 to 75 characters in print [judgment] (Butterick
   allows to 90, or two to three alphabets [S7908]).
   Run here: 85 mm at 10 pt gave 48 characters (`cpl 85 10`); 170 mm
   gave 96, so split a full A4 width into two columns.
4. Leading 120 to 145 per cent of the point size [S7910]; in Word set
   "Exactly" in points, because Single, 1.5 and Double are about 117,
   175 and 233 per cent [S7910].
5. Paragraph spacing: after the paragraph, not blank lines; 0.5 to 1
   line [judgment].
6. Accessibility: text survives line height 1.5, paragraph spacing 2,
   letter spacing 0.12 and word spacing 0.16 times the size without
   loss [S7906]. A layout that clips at those settings fails for a
   reader using them.

## Tables

- Use a table for number grids and side-by-side layouts [S7911].
- Fix the two defaults: remove cell borders except thin rules between
  groups, and add cell margins [S7911].
- Right-align numbers and use tabular figures; left-align text; one
  header row set to repeat on each page; no vertical rules.
- Row height 7 to 8 mm for 9 pt text [judgment].

Starting point: body 10 pt on 13.5 pt, ratio 1.25, column 85 mm, 2
columns on A4 [judgment].

## Arabic and mixed text

Arabic paragraphs take 1.5 to 1.8 leading of the point size, and when
both languages are equal, match the Arabic alef to the Latin capital
height first; that is usually 5 to 10 per cent larger [judgment]. Set numbers in
Western digits unless the client's style
differs (see [UAE angle](../../uae.md)). Test every table in both
directions before layout is final.

## When to depart

- A slide is read from a distance: larger body (18 pt and up).
- Legal or tender texts: the buyer's font and size win.
- Small print: floor of 6.5 to 7 pt for a label; card lines follow
  the card sizes: English details 6.5 to 8.5 pt, Arabic 7.5 to 9.5
  [judgment] [S7909].

## Trap

Mixing a document font with a different "exactly" leading in each
style. Define styles once; no manual size changes in the text.

## Choosing

- A 40-page usage guide: styles driven, five sizes, 2 columns. Not
  page-by-page fixes: edits will break them.
- A one-page letter: 1 column at 10.5 pt, tables. Not a
  dense column grid.
- A table of figures on a slide: tabular numerals,
  repeat headers. Not tabs and spaces.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

"Bait Al Zayt" (invented), a Fujairah olive-oil exporter, needs an
8-page usage guide in English and Arabic. Body 10 pt on 13.5 pt (135
per cent), scale 1.25: 10, 12.5, 15.6, 19.5 pt; 85 mm columns, 48
characters per line; tables with repeat headers. Contrast of the
dark-green headings on cream checked with `contrast` = above 4.5.
