# Framework: annual and impact report structure

Verified: 2026-12-14

## When to use

A company, foundation or public body wants an annual, impact or
sustainability report. The designer does not write the numbers or the
legal content; the client's finance and legal staff own them.

## What a UAE listed company must publish is not ours to state

Listed companies publish an annual report with the board report and audited
statements, a governance report, an audit committee report and a
sustainability report; the rules and the regulator's name have changed [S7919]
[S7920] [unverified]. This pack states no rule. The designer asks the client
which parts are mandatory, who signs them and by when, and builds the layout
around the answers [judgment].

## Rule: one spine, three layers

1. Spine: letter, year in numbers, strategy, performance by area,
   governance, then financial statements. Done when every page is
   one of these.
2. Layer one is the fast read: the year in numbers, six to eight
   figures, each with a base year. Layer two is the story. Layer three
   is the audited material, set plain.
3. Number pages: figures the client provides, in a table style from
   [document typography](document-typography.md); a chart only after
   [data charts](../../frameworks/data-charts.md) checks.
4. Audited pages are locked after sign-off; a designer never edits a
   figure (see [what we never state](../../frameworks/what-we-never-state.md)).

## Starting points [judgment]

- Page size A4 portrait; 80 to 120 pages for a mid-sized company;
  a digital-first version adds links and a shorter PDF.
- Text 9.5 to 10 pt on 13 to 14 pt, one 85 mm column or two 80 mm.
  Run here: `doc-checks.mjs cpl 85 10` gave 48 characters per line,
  inside our print range of 45 to 75
  [judgment] (Butterick allows to 90 [S7908]); two 60 mm columns at 9 pt gave
  38, too short.
- Section colours from the brand; contrast of text on colour from
  `doc-checks.mjs contrast`, 4.5:1 for body [S7905].
- Financial statements in a plain, narrow, tabular-figure face.

## When to depart

- An impact report for donors: lead with people and place, put the
  finance at the back in one table.
- A government body's report: the entity's identity guide wins
  (see [government sector](sector-government.md)).
- A short "year in review" for a small firm: eight pages, no
  statements, a QR to the full file.

## Trap

Late changes after the auditor's sign-off. Agree a freeze date in the
job note; every number change after it goes back to the client's
finance lead in writing.

## Choosing

- Investors and regulators: full report, statements included. Not a
  glossy summary alone: readers need the primary pages.
- Donors, community, staff: impact report. Not a financial report:
  it hides the story they came for.
- A search engine and a phone: HTML or tagged PDF plus the print
  file. Not print-only: many readers open it on a phone.
- Both Arabic and English readers: two complete editions. Not a
  half-translated one.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

"Al Wasl Logistics" (invented), a free-zone firm, asks for a 48-page
report for lenders. Spine as above; 7 figures on page 4; finance
pages 36 to 46 supplied locked by the client's accountant; freeze
date 10 working days before print. 48 is a multiple of 4.
