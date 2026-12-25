# Grids: baseline, column and modular layout systems

Verified: 2026-12-14
Pages read today: typography and WCAG pages read today.

When you need X, read from the line of Y:
- Setting up a print grid: "Print grid".
- Web and app grids: "Screen grid".
- Which grid for which job: "Choosing".
- Arabic and bilingual layouts: "Right to left".

## When to use

Use at the start of any multi-element layout: a poster, a brochure, a
page, a slide, a deck, a screen. The grid is chosen before the first
element is placed. Responsive breakpoints are `responsive-layout.md`;
hierarchy is `hierarchy.md`; type sizes are `type.md`.

## Parts of a grid

- Margins: the space around the live area. Inner margins on facing
  pages are often narrower than outer, or the other way if the book is
  thick (the gutter hides some page).
- Columns: vertical bands that hold text and pictures; gutters are
  the gaps between them.
- Baseline grid: horizontal lines at the body leading; text sits on
  them so lines across columns align.
- Modules: a column grid cut by horizontal lines into rectangles;
  pictures and blocks fill whole modules.
- Hanging lines and keylines: where headings and pictures start.

## Print grid

Method (A4 portrait, 595.28 x 841.89 pt):
1. Set the body size and leading first: 10 pt on 12 pt is a start
   for Latin text; Arabic needs more leading, 10 pt on 15 to 16 pt
   [judgment] (`arabic-type.md`).
2. Make the text area height a whole number of baseline steps: top
   margin 54 pt, 58 lines of 12 pt = 696 pt, bottom margin 91.89 pt.
3. Choose the columns by the content: one for a report, two for a
   brochure, six for a mixed layout. Six columns on 499.28 pt of
   text width (48 pt side margins) with 12 pt gutters gives columns of
   73.21 pt; pictures span 2, 3, 4 or 6.
4. Set heading sizes in multiples of the baseline (24 pt on 24 pt,
   so they take two lines) so rows stay on the grid.
5. Hang pictures from the top of a module and align the last line
   of text to a module bottom. Done when every element's edge
   lies on a grid line or a stated exception.
Depart when: a feature spread needs to break the grid; break it on
purpose and only once per spread.
Trap: a baseline grid on a layout with many captions at different
sizes; give captions a leading that is half a baseline (6 pt steps).

## Screen grid

- Rule: use a column count that divides evenly: 4 on a phone, 8 on a
  tablet, 12 on desktop; fluid columns with fixed gutters
  (`responsive-layout.md`).
- Start: 12 columns, 24 px gutter, 1,200 px container: each column is
  (1200 - 11 x 24) / 12 = 78 px. A spacing scale of 4 or 8 px steps.
- Depart when: content is a single reading column (an article):
  limit the line to 60 to 75 characters [judgment], not a grid.
- Trap: a grid that ignores the Arabic line's greater length; test
  both languages at the same width.

## Other methods

- Golden section and root rectangles: proportions for a poster or a
  logo lock-up; a starting guide, not a rule [judgment].
- Rule of thirds: for photographs and heroes, see `photo-direction.md`.
- Axial layouts: everything hangs from one centre line; formal, for
  invitations and certificates (`small-printed-piece.md`).
- Swiss, asymmetric: flush-left text, wide white; modular grids of
  four to eight fields for dense information.

## Choosing

- Annual report with tables and charts: a modular grid with a baseline
  grid. Not free placement; tables break.
- Menu or brochure with few words: a two or three column grid with
  large whitespace. A strict baseline is not needed.
- Social post or story: no formal grid; use margins, a safe area
  (`platform-specs`) and three alignment lines.
- Dashboard or product UI: a 12-column responsive grid and an
  8 px spacing scale (`product-interface.md`).
- Invitation or certificate: an axial or centred layout.

## Right to left

- Mirror the grid, not the content: the first column and the
  strongest alignment move to the right; page one of an Arabic book
  opens on the right and the spine is on the right.
- Bilingual pages: use one shared grid with the same columns so the two
  versions share lines (`playbooks/bilingual.md`).
- Numbers, Latin brand names and phone numbers stay left to right
  inside the line (`arabic-type.md`).

## Sourced figures and traps

- Butterick: a line of 45 to 90 characters (2 to 3 alphabets) reads
  well [S17200]; the 60 to 75 above is a stricter [judgment] for
  narrow columns, so a column below 45 or above 90 is the fault.
- Leading: 120 to 145 per cent of the point size for most text
  [S17201]. 10 on 12 is 120 per cent, the floor of that range.
- Print body 10 to 12 pt; web body 15 to 25 px [S17202].
- WCAG 1.4.12: content must survive line height 1.5, paragraph
  spacing 2, letter spacing 0.12 and word spacing 0.16 times the
  font size without loss [S17203]. A fixed-height text box on a
  grid fails this; let boxes grow.
- Trap: Arabic leading of 15 to 16 pt on 10 pt is 150 to 160 per
  cent, above Butterick's Latin range by design; it is [judgment]
  from Arabic type, not from these pages.
