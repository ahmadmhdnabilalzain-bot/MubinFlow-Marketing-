# Index: unit F2, print production and the missing kit items

Verified: 2026-12-13

What this unit adds to the pack, and which file answers which question.
Every method states the rule, a starting point, when to depart, the
trap and a "Choosing" part: what each option fits, what it does not
and why (4gx). Nothing here is a default; the brief decides.

## Print production (frameworks)

- [Paper stocks](paper-stocks.md): gsm, caliper, bulk,
  grain, coated or not, opacity, sizes, humidity.
- [Print processes](print-processes.md): offset, toner,
  Indigo, inkjet, screen, flexo; the crossover and its trap.
- [Finishes](finishes-reference.md): foil, emboss, spot UV,
  die cut, lamination, pass order, line sizes.
- [Colour and proofs](colour-and-proofs.md): profiles, TAC,
  rich black, spot inks, delta E, five proof types.
- [Print condition data sets](print-condition-data-sets.md): which
  FOGRA set or profile for coated, uncoated, laminated and unknown
  stock.
- [Imposition](imposition.md): yield, schemes, gang runs,
  file boxes, free tools.
- [Sustainable print](sustainable-print.md): FSC, claims,
  waste, the UAE bag rule.
- [UAE print vendors](uae-print-vendors.md): vendor types,
  the quote method, lead time and the calendar.

## Kit items (playbooks)

- [Specify the print job](specify-the-print-job.md): the
  brief to hand-in, with a quality gate.
- [Certificates and vouchers](make-certificates-and-vouchers.md)
- [ID cards and passes](make-id-and-passes.md)
- [Uniform marks](make-uniform-marks.md)
- [Notebooks, diaries, calendars](make-diaries.md)
- [Labels and bags](make-labels-and-bags.md)
- [Promotional products](make-promo-products.md)
- [Exhibition graphics](make-exhibition-graphics.md)

## Example, script, evals

- [Najma Opticals spec](najma-print-spec.md): one job through
  the playbook, checks run.
- `scripts/print-checks.mjs` (tests beside it): `fit`, `spine`, `tac`,
  `grain`, `stitch`.
- Questions with keys: `evals/business-kit-designer/f2-questions.md`.
- Sources: S5200 to S5231 in [sources](../../sources.md).

## What was run here, 13 Dec 2026

Ghostscript 10.02 and qpdf were installed and used (ink coverage, raster
peak TAC, page boxes, page count); the script's checks and its tests
ran; a voucher-code generator ran 10,000 codes. Scribus, Pantone
tools and a spectrophotometer were not run: Scribus is free and
untested here; the others need the owner. See each file.
