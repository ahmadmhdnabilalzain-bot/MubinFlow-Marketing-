# Playbook: review a design deliverable

## Trigger
A `design-deliverable` (visual assets with variations and exports)
is sent for review. You are a reviewer beside the social media
manager (fit for the platform) and the Arabic editor (Arabic); the
creative director signs.

## Inputs
`design-deliverable` with its exports, `production-plan`,
`creative-brief`, brand guidelines, the claims log, the source log,
the platform sizes and safe zones (platform-specs), and for generated
pictures the signed `generation-plan` with its attempt reviews.

## Steps
1. **Check the set is complete**: every placement in the brief has a
   file at the stated size; none is above its ceiling or upscaled
   (platform-specs `delivery-ceilings.md`). Done when each placement
   is `pass` or `fail`.
2. **Check each generated picture has an accepted attempt** on
   record and that the exported picture is that attempt's file, not
   another. Done when ids match.
3. **Check the product and the claims**: product against its
   reference in every export; every figure, price and date against the
   claims log by string. One changed digit is critical.
4. **Check type and lettering**: set by the design tool, never drawn
   by a model; contrast at least 4.5 to 1, large text at least 3 to 1
   [S1]; hierarchy holds at thumbnail size; nothing under a platform's
   interface area. Arabic goes to the machine check and the reader panel
   ([words](../frameworks/words-on-screen-and-captions.md)).
5. **Check brand conformance and the system**: logo, colour, type
   and tone each against a cited guideline rule, with page and value
   seen ([brand](../frameworks/brand-conformance.md)); the Arabic
   version is designed, not mirrored by rule alone; the same offer
   reads the same in both languages. No guideline on file: hold the
   item. Conformance and the leaders' bar are two verdicts; write both.
6. **Check access**: alt text, colour-only meaning, reduced motion
   and reading order ([rows](../frameworks/accessibility-rows.md)).
7. **Check regulator rows and contact points**: for a regulated
   client the approval, licence and permit rows
   ([regulator rows](../checklists/regulator-rows.md)); every phone
   number, URL, handle and QR code against the approved sheet
   ([contact points](check-contact-points.md)).
8. **Check provenance and rights**: the source log lists every
   image, font and generated element with a licence line; generated
   pictures of people have consent on file, and a label where a
   viewer could take a scene for a record.
9. **Put the key pieces beside the references**: first frame or
   hero layout against the leaders' at the same position. Write
   "at the level", "below" or "not judged".
10. **Write the review**
   ([design template](../templates/review-design-deliverable.md)):
   verdict `pass`, `return` or `hold`, with the fix list by export.

## A print file: effective resolution and the margin

Pixels per inch at final size is pixels along an edge divided by
inches along the same edge, and the need falls as the viewing distance
grows: outdoor banners from 6 m 50 to 100 ppi; trade-show graphics at
1.5 to 3 m 100 to 150; retail posters at 1 to 1.5 m 150 to 200; close
work under 60 cm 200 to 300 (read 2026-12-14) [S18624][S61].
The printer's stated minimum governs; the table is for when none is
given. Check:

1. Final size including bleed, in inches (mm / 25.4). Done when written.
2. Effective ppi = placed pixels / those inches, after every scale and
   crop in the layout, not the figure in the file's own properties.
3. Needed pixels = inches x the printer's minimum. Add a margin of at
   least 20 per cent on the minimum, so a crop, a bleed extension or a
   last scale-up cannot drop the file below it [judgment].
4. Logo, type and Arabic lettering in vector; only photographs are
   raster.
5. If the source is too small, say so before any tool enlarges it; the
   fix is a larger source, not an upscale.

Worked case (invented): a 3 m wall banner built from a 2,400 px image,
printer minimum 100 ppi. 3 m is 118.1 in, so 2,400 / 118.1 is about 20 ppi.
At the minimum it needs 11,811 px; with the 20 per cent margin, 14,173
px (120 ppi). Verdict: return, one change, rebuild from the original
photograph; the designer owns it, and the reviewer re-reads the export
on the next working day.

## Measurement conditions first

Two colour readings of one colour disagree (two instruments, two
printers, a proof and a press sheet). Router words "two
instruments", "colour reading". Do not compare numbers first:
`measurement conditions first`.
1. Compare the conditions of each reading: mode and illuminant,
   gloss included or not, aperture, backing, calibration date, and
   whether it is the same patch. Done when each is written for both
   readings.
2. If any differ, ask for one reading under one stated condition,
   from one instrument or both under the same setup. Never average
   two instruments.
3. The printed pack governs: the approved sample or the signed
   proof is the reference, not a number from a sheet.
4. Judge by one colour-difference formula (the one the brand sheet
   names) on the same condition. Report the figure and the formula.

Worked (invented): a Dubai packaging brand, "Habbat", a teal lid.
Printer A reads Lab 52/-28/-6 (D50, gloss included, 2 mm, white
backing, calibrated 2 Dec). Printer B reads 54/-25/-7 (D65, gloss
excluded, 8 mm, black backing, calibrated in October). The numbers
differ, but so do four conditions: no comparison is made. Ask both
for one reading at D50, gloss included, 2 mm, white backing, same
patch; the signed pack is the reference; judge on one formula. The
return names the graphic designer and the printers by role.

## Choosing

- A large banner seen from afar: 100 ppi can pass; do not demand 300.
- A retail poster read at arm's length: 150 to 200 ppi at final size.
- A printer who states a minimum: the printer's figure governs; the
  table is for when none is given.
- A screen deliverable: pixels per the platform's spec, not ppi.

## Traps

- Judging ppi from the file's own metadata, not the placed size.
- Demanding 300 ppi everywhere: it slows the printer's RIP with no
  visible gain at distance [S18624].
- Leaving bleed out of the size before the division.
- Passing contrast read by eye: compute it [S18602].

## Decision points
- A layout that meets every measure and has no focus: return with
  the hierarchy named ("three things equal in weight; the price must
  lead").
- A fault in one export of twelve: return that export only and say
  the rest stand; do not reopen the set.
- A pass that depends on a check not yet run (the Arabic machine
  check, the reader panel) is `hold`, not `pass`.

## Quality gate
[Design checklist](../checklists/design-review.md); no item blank.

## Output
A design review; a fix list by export id.

## Failure modes
- Reviewing the designer's preview, not the exports.
- Missing that two exports use different attempts of one picture.
- Accepting an Arabic version because the English one is right.

## Hand-in check
Before sending, ask yourself:
- Were the conditions of two colour readings compared before the
  numbers, and was one reading asked for?
- Is the printed pack the reference, and one formula used?

## Effort
A set of twelve exports: 30 to 45 minutes.
