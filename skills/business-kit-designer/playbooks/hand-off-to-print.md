# Playbook: hand off to print

Verified: 2026-12-14 (Wikipedia pages on ISO 216, cards, bleed and
envelopes read today; not the ISO text).

## Trigger

A printed item is signed off and the client chose a printer or a sign
maker. We prepare and hand over; the client orders and pays the printer.

## Inputs

Signed items, the printer's written spec sheet, the data sheet, the
confirm log, the cover-note format.

If a proof is unsigned or a slot says `to confirm`, stop and read
[release before signature](release-before-signature.md) first.

## Steps

1. Give the client the twelve questions to put to the printer in
   writing before building, asking for the printer's own sheet first:
   trim, bleed, safe margin, colour profile, resolution, fonts, PDF/X
   flavour, finishes, proofs, file transfer, quantity, lead time. Done
   when each answer is on file.
2. Build to trim plus bleed. Bleed 3 mm and safe margin 5 mm are what one
   UAE printer states; the printer's own number wins. A business card
   keeps 6 mm inside the trim. Done when marks
   show trim and bleed.
3. Colour: convert in one place with the named profile; brand CMYK values
   are a starting point, never exact. A printer that converts RGB itself
   shifts colour; supply CMYK. Done when converted values sit next to the
   brand values. Check the data set against the job: coated, uncoated,
   laminated (FOGRA49 matt, FOGRA50 gloss film on FOGRA39; FOGRA56 matt,
   FOGRA57 gloss on PSO Coated v3) or unknown stock; with
   an unknown stock convert nothing yet and write "conversion pending
   stock" [S34403][S34404]. Worked case: a matt-laminated folder on
   coated board, printer's sheet "PSO Coated v3, matt film": use
   FOGRA56 (`PSO_Coated_v3_Matte_laminate.icc`) [S40603], not the
   bare-sheet profile; name the laminated set
   apart from the base set [S40002]; see [print condition
   data sets](../library/f2/print-condition-data-sets.md).
4. PDF/X flavour: the one the printer names. When silent, CMYK PDF/X-3
   from our kit, fonts embedded, 3 mm bleed; with no profile named, PSO
   Coated v3 on coated, PSO Uncoated v3 on uncoated. X-4 or X-1a only
   when asked (X-1a needs a tool we do not run). X-3 and X-4
   allow colour management; X-4 allows transparency and layers and needs
   an XMP metadata stream [S5]. The brand kit marks X-3 by Ghostscript,
   which supports X versions 1, 3 and 4 [S3] (its manual also warns that
   only X-1 and X-3 are supported, so X-4 is unproven [S34409]); we do
   not claim a validator has passed the file. Done when the flavour
   matches the printer's ask and the cover note says "marked", not
   "certified". Switches: see [Ghostscript PDF/X switches](
   ../library/m7/ghostscript-pdfx-switches.md).
5. Fonts embedded or outlined; for Arabic, outline only after the final
   shaped text is approved and keep a live copy. Done when each join and
   dot matches the live file.
6. Preflight with the print code: ink limit, resolution, fonts, bleed.
   Done when the report is saved with the files.
7. Proof before the run: a digital proof at minimum, a press proof for a
   large run, matching colour across card, letterhead and envelope on one
   recipe. Done when the client signs the proof.
8. Write the cover note: item, size, stock, finish, quantity from the
   client's quote, proof status, spot or special layers, the printer's step
   where a foil or spot layer is made by hand, and the words that the
   client orders and the print run is theirs. Done when the note is
   readable by the printer without us.
9. Never send the files to the printer ourselves; the client or an
   authorised person does, after release. Done when the person's name is
   in the job record.

## Back-timing a tender

A tender has a hard hour. Work backward from it, in working days,
Monday to Friday, and say which step has no float.
Method: tender hour; less one working day for the portal upload and
courier; less the printer's days from approved proof; less the proof
day; less the client's approval day; less the build; less the confirm
gate. Whatever is left is the float.
Example (invented): 12 days from Thu 2027-10-28 is Tue 2027-11-09
17:00. Bound copies must be in hand Mon 2027-11-08 17:00. With 4
printer days from the approved proof, the proof is approved by Tue
2027-11-02; files by noon Mon 2027-11-01; confirm items closed Fri
2027-10-29. That leaves one working day in the plan; an unanswered
confirm item or a failed preflight uses it. The portal PDF is built
from the same files and released first.

## Decision points

- Printer wants a different bleed from the file: rebuild; do not crop.
- Foil, emboss and spot UV: named spot layers built by the printer until
  code does it; say so in the note.
- Rich black or tiny reversed text: change before export.
- Quantity, price and date are the printer's quote; do not state them.

## Quality gate

Printer's sheet followed; preflight saved; proof signed; every confirm
item resolved; cover note complete.

## Output

Print files, preflight report and cover note in `design-deliverable`.

## Failure modes

- A file made to our defaults and rejected; costs a day.
- Colour differs across items printed at two printers; use one.

## Effort

A couple of hours per item once the sheet is in hand.

## Choosing

- Files to the client's chosen printer, the flavour named, else X-3:
  every printed item. Misfit: an item whose proof is unsigned, which
  waits (see release before signature).
- Digital proof only: a short run or a plain one-colour item. Misfit:
  a colour-critical brand colour or a large run, which needs a press
  proof.
- Outline Arabic in the print file: after the final shaped text is
  approved. Misfit: a job still taking edits; send live fonts and
  keep the outlined copy for the last round.
- Tender back-timing: any hard hour. Misfit: a routine reorder.

## Sourced figures and traps

- Bleed is the extension of colour past the trim line; 3 mm is the
  usual standard, 2 to 5 mm by printer, 6.35 mm extra on large-format
  posters, and about 6 mm for die-cut shapes because the sheet moves
  in the cut [S15815]. Use the printer's own number.
- A and C series sizes share the 1 to root 2 ratio: an A4 sheet folded
  once is A5 and fits a C5 envelope; unfolded it fits C4 [S15813].
  DL is the long envelope that takes an A4 folded in three [S15816]
  [judgment: the folding].
- Trap: a file built to the trim only; the printer adds nothing for
  you and a white edge shows after cutting [S15815].
- Trap: a different bleed from the printer's: rebuild, do not crop
  (see the decision points).
