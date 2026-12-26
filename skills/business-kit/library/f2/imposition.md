# Framework: imposition, gang runs and file preparation

Verified: 2026-12-13

## When to use

Use it when a job prints several items on one sheet,  a card run is
ganged with other jobs, or the printer asks for "imposed" or "single
pages". Most UAE printers impose in their own software; the designer's
duty is a file that imposes cleanly and a spec that tells the printer
the sheet it was designed for.

## The sheet and the yield

Rule: size the item to the press sheet before the design is final. The
yield is how many trims fit with bleed and a cut gap. Between two
trims the gap holds both bleeds, so gap = max(gutter, 2 x bleed); at
the sheet edge one bleed plus the press margin is needed.
Starting point: bleed 3 mm, gutter 0 (the gap is then 6 mm), margin 5 mm
all round for gripper and colour bar [judgment]. Offset presses grip
the sheet at one edge, typically 8 to 12 mm, and nothing prints there;
the printer gives the figure [judgment].
Run here: `print-checks.mjs fit 320 450 90 50 --bleed 3 --margin 5 --qty
1000 --spoil 30` gave 3 across by 7 down, 21 cards, 65.6 per cent of the
sheet used, 78 sheets for 1,000 with a 30-sheet spoilage allowance and
638 overs. The same cards at 85 x 55 mm (a size also in use) gave a
different yield: run the check on both before choosing a size.
When to depart: a size that wastes a third of the sheet is dear. A 5
mm trim change on a card can lift the yield by two. Offer it only when
the brand allows.
Trap: spoilage is the printer's number; the 30 above is a placeholder.
Ask the printer's make-ready allowance, which grows with the number of
colours and finishes.

## Imposition schemes

- Step and repeat: one item copied across the sheet. Cards.
- Work and turn: one plate, the sheet printed on one side, flipped
  left to right, and printed again with the same plate; the item
  must fit half the sheet.
- Work and tumble: flipped top to bottom.

## Gang runs

A gang run prints many jobs on one sheet to share plates and press
time. Rule: jobs must agree on stock, colours (CMYK only), finish and
roughly the same ink coverage. Starting point: business
cards are ganged by the printer; the
designer supplies single-item PDFs at trim plus bleed.
Depart when: a brand colour is critical. A gang sheet is printed once for
all jobs, so one job's heavy ink pulls the colour of the next in its ink
zone; ask for a dedicated run or a digital proof.
Trap: a gang job has no press check and no colour proof. Do not gang a
spot-colour job or a job with a dark full-bleed solid next to a light
one.

## File preparation for a clean imposition

1. One item per page, trim plus bleed, same page size throughout.
2. TrimBox and BleedBox set in the PDF so software finds them. Run
   here: a PDF from Ghostscript with no boxes set printed the
   MediaBox, CropBox, BleedBox, TrimBox and ArtBox all identical
   (255.1 x 155.9 pt) in `pdfinfo -box`, so a printer's software would
   find no bleed. Always run `pdfinfo -box` on the export and check that
   BleedBox is larger than TrimBox.
3. The printer's named PDF standard, else CMYK PDF/X-3 with 3 mm
   bleed; X-4 or X-1a only when asked (X-4 keeps live transparency
   [S3]). The brand kit marks, it does not certify.
4. Fonts embedded or outlined; images 300 ppi at final size for print.
5. No crop marks inside the bleed if the printer adds its own;
   otherwise marks offset 3 mm outside the trim [judgment].
6. Spreads vs singles: ask. Singles for imposition, spreads for the
   client's reading proof. Never supply both under one name.
7. A saved page-count check: `qpdf --show-npages file.pdf` on the
   export (run here, returned 1 for the test file).
8. Name files with the job, item, size, version, language; never "final".

## Scribus and free tools

Scribus (open source) can make a PDF with bleed and marks and set page
boxes; it was not installed here and its exports were not tested
[unverified]. For checking: Ghostscript and qpdf were installed here
and used above. Paid InDesign and imposition tools are marked
"needs the owner"; nothing is bought.

## Choosing

- 1,000 cards, one design: single-item PDF, printer steps and repeats.
  Not a hand-built 21-up sheet; the printer's sheet differs.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

A Ras Al Khaimah solar installer wants 1,000 cards and 1,000
letterheads. The cards fit 21-up on SRA3 with 3 mm bleed (print-checks
fit); if the client allows 85 x 55 the yield changes. Both sizes are
quoted; the one with the better yield is offered, with the design
change named. The letterhead prints 1-up on A4 with no bleed where the
design keeps inside the printer's margin.
