# Playbook: prepare print files

Verified: 2026-12-14 (printer's spec wins; profiles from ECI
[S8636], workflow from Ghent [S8638]; bleed and ppc figures
[judgment] unless the printer states them).

## Trigger

An asset is going to a printer: flyer, brochure, poster, roll-up, sign,
label, pack or any finished piece with special finishing. The numbers
and profile rules are in `print.md`; the pack's shape and finishes are
in `packaging-and-finishing.md`. This playbook is the order of work
from printer's spec sheet to signed proof.

## Inputs

`design-deliverable` (signed layout), `brand-guidelines` (colour
values, fonts), `creative-brief` (quantity, date, budget), final copy
and signed label text from `compliance` where a label applies, the
printer's spec sheet.

## Steps

1. Get the printer's own spec sheet, through the client, before you
   build the file. Done
   when you hold answers to the ten questions below, in writing.
   A UAE flyer printer published 3 mm bleed and
   a 5 mm safe margin [S17][S18] (6 mm on a business card);
   large-format printers ask for more [judgment], so never assume.
2. Set up the document at trim plus bleed, with the dieline layer if
   a pack. Done when trim, bleed and safe lines show on screen.
3. Place content: live text inside the safe margin, background inside
   the bleed; on a bound spread, hold the spread loss (`print.md`,
   Signatures and binding). Done when no text can be cut in a 1 mm shift.
4. Colour: build in the printer's CMYK profile; convert RGB images
   once, in one place. A UAE printer states that it converts RGB and
   spot to CMYK itself, which shifts colour [S18]. Check brand
   colour values after conversion. Done when the converted values
   are recorded next to the brand values.
5. Images: 300 dpi at final size for near-view print [S18]; check
   large format against the viewing-distance bands in `print.md`.
   Work effective ppi per image (pixels / inches placed): 1,200 px at
   105 mm is about 290 ppi, at 216 mm about 141. Never upscale. Done
   when a table of image, pixels, placed mm and ppi is saved.
6. Type: embed or outline all fonts [S18]. For Arabic, outline only
   after the text is final and shaped in a layout engine that joins
   letters; an outlined mistake cannot be edited. Keep a live copy.
   Done when the outlined file shows every join and dot as in the live
   file.
7. Finishes: build each as its own spot layer, named as the printer
   asks, with a note on what it does. Foil is 100% black on its own
   layer; ask the foil house, through the client, for line, gap and
   type minimums (Arabic included) and thicken or deboss anything
   under them. Done when the printer confirms the layer names and a
   foil sample of the real lettering on the real stock is approved.
8. Black and ink: set body text under 12 pt in K100; take the total
   ink limit for each stock from the printer in writing, through the
   client (uncoated is lower than coated), one profile per stock. Spot
   against CMYK, with a written tolerance on the job stock, is decided
   here (`print.md`). Done when the preflight shows no text under the
   rule in four-colour black and the limit is on file.
9. Export PDF/X: supply the flavour the printer names (X-1a for CMYK
   with flattened transparency, X-4 for live transparency) [S13].
   When the printer is silent, send CMYK PDF/X-3 from our kit,
   fonts embedded, 3 mm bleed, and say so in the cover note; X-4 or
   X-1a only when the printer asks. Done when the printer's profile is
   embedded or declared and the preflight report passes.
10. Preflight with a profile that checks fonts, images, ink limits,
    bleed and overprint. Done when the report is saved to the job
    folder.
11. Read the PDF at 100 per cent, panel by panel, with a Claude Opus read-back
    for
    every Arabic line: words, order, numerals, dots. Done when each transcript
    matches the approved text and the words have passed the attested-usage
    check.
12. Hand to the client for the printer with a cover note: files, size,
    quantity, finish list, profile used and anything unusual. Ask for a proof
    before the run.
13. Work the dates back from delivery in working days, with the
    printer's days from approved proof: files, proof, approval, run.
    A table of day, step and owner goes in the cover note. Cut scope
    (a finish, pages by whole signatures), never the proof.
14. Check the proof against the file: colour, finish, trim, panel
    order. Done when the client's authorised user releases (release
    level, LEDGER 4a) and prints their name on the proof record.
    Nothing goes to press without the client's release.

## The ten questions for the printer

1. Trim size and bleed.
2. Safe margin from trim and from folds.
3. PDF flavour and version.
4. Colour profile and total ink limit.
5. How spot colours are handled.
6. Minimum resolution by product.
7. Font handling: embed or outline.
8. Finishing layers: names, colour, overprint.
9. Proof types and what each costs.
10. Lead time from signed proof to delivery.

## Decision points

- No reply from the printer by the deadline: send CMYK PDF/X-3 from
  our kit with the paper's profile, and say so
  in the cover note (`print.md` rule).
- RGB-only brand colour in print: ask the Creative Director whether a
  spot or a CMYK equivalent is brand-correct.
- Proof off-colour: do not nudge values blind. Ask for the printed
  numbers and the profile, then adjust the profile, not the art.
- Short run under about 500: digital press with a printer proof is
  usually enough [judgment]; offset needs a press check when colour
  is the point.

## Quality gate

Preflight clean; ten answers in writing; converted colours recorded;
Arabic passes OCR read-back, shaping check and the Arabic gate; finishes
layered; proof released by the client against the file; job folder
holds the PDF, the report, the printer's reply and the proof record.
Use the pre-hand-off checklist.

## Output

`design-deliverable`: print-ready PDF, native files with live text,
preflight report, spec answers, proof record. Template:
`templates/design-deliverable.md`.

## Worked mini-example

Sahaab Skin Clinic A5 flyer (fictional, see `print.md`). The printer's sheet
gives 3 mm bleed, 5 mm safe, and PDF/X-1a. Document 154 x 216 mm for trim 148 x
210. Arabic and English sides, outlined after final reading. Regulator approval
line and licence number sit inside the safe area at 8 pt minimum. Preflight:
pass. The Claude Opus read-back flags one misplaced dot; the live file is
corrected,
re-outlined and re-flighted. Proof is signed by the clinic's operations manager
after the medical director has cleared the claims.

## Failure modes

- Preflight run once, before the last change.
- Fonts outlined before copy was final.
- Finishes on the same layer as ink.
- A proof compared by eye with a screen, or approved from a phone
  photo: colour cannot be judged on a phone, so ask for a contract
  proof on the job stock, signed by the client's authorised user.
- No record of who released it.

## Effort expected

A flat piece: half a day with the printer's sheet in hand. A pack with
finishing: one to two days plus proof time [judgment].

## Choosing

- Build to the printer's own spec sheet: every job. Misfit: none; with
  no sheet the job waits for one, since bleed and profile differ.
- Outline Arabic: only after the text is final and shaped; keep a live
  copy. Misfit: a job still taking edits, which ships live fonts.
- CMYK PDF/X-3 from our kit: the printer is silent. Misfit: a printer
  that asks for X-4 (see print depth in `library/d13`).
- Foil as its own spot layer: any foil or emboss. Misfit: a finish the
  printer builds by hand; send the artwork and a note, not a layer.
