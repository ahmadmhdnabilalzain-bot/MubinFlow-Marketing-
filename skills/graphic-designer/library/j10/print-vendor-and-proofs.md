# Print vendor briefs and proofing

Verified: 2026-12-14 (ECI, Fogra, Ghent Workgroup, PDF/X and Delta E
pages read; no local press or vendor price could be read).

Use when: sending work to a printer or sign maker, choosing a proof,
reading a colour bar or deciding whether a job passes. Not for: file
set-up details (see
[prepare print files](../../playbooks/prepare-print-files.md));
colour on screens (see [wide-gamut](wide-gamut.md)).

Map: the vendor brief from "Vendor brief"; proof types from "Proofs";
reading a proof from "Reading a proof"; the choice from "Choosing".

## Vendor brief

- Rule: one written brief per job. Quantity, size, stock and weight,
  colours (CMYK, spot), finish, file format, delivery date and place,
  proof type, who signs it. The client sends it and collects the
  vendor's written confirmation.
- Through the client, ask each vendor: which standard they print to,
  which press profile to use, what file format they want, their proof
  type, their lead time, their approval step. [judgment]
- Standards: offset sheet printing in the ISO 12647 family; Fogra
  publishes the process standards and profiles (a revision of ISO
  12647-2 was announced for training in January 2027), and ECI lists
  the press ICC profiles. Ask the printer which profile they run;
  do not assume. [S8636][S8637]
- Files: PDF/X is the exchange family for print (ISO 15930); PDF/X-4
  allows colour management, transparency and layers, older PDF/X-1a
  does not [S8639]. The Ghent Workgroup publishes workflow
  specifications and test suites for print and packaging. [S8638]
- Depart when: a digital or large-format vendor wants RGB files and their
  own profile; then follow their specification in writing.
- Trap: sending a file and a date only. The vendor fills the silence
  with defaults.

## Proofs

- Soft proof: on screen, with the press profile simulated. Cheap, quick,
  not a contract. Fit: early checks and layout. Misfit: a colour-critical
  brand colour. [judgment]
- Hard proof (digital contract proof): printed on a calibrated proofer
  to the press standard, often with a control strip. Fit: sheet
  and packaging jobs with brand colour. Misfit: a flyer. [judgment]
- Wet proof or press proof: the real press, paper and ink. Fit: the
  highest stakes (a luxury pack). Misfit: cost for ordinary jobs.
- Press check: the client attends the press and approves sheets; we
  attend none. Fit: large runs. Misfit: small runs.
- Sample on the real stock: for sign, vinyl and fabric, a printed
  sample of the file, cut and fixed. [judgment]

## Reading a proof

1. Is it the right file, version and date.
2. Control strip: where the vendor includes a media wedge or colour
   bar, ask which standard it checks and what tolerance they met; a
   proof that cannot say is a picture, not a proof. [judgment]
3. Text and edges: sharp, no fringes; small and reversed text legible.
4. Brand colours: against a swatch, in daylight, with the stock.
5. Colour difference: Delta E is a number for how far a colour is from
   its target; small values are imperceptible to most people, and the
   tolerance for the job is agreed with the vendor in writing. [S8648]
6. Fold, trim, finish: shown on a dummy.
- The client signs it only after steps 1 to 6; note date and name. The signature
  moves responsibility for colour and text, so do not sign under time
  pressure. [judgment]
- Trap: judging colour on a phone or under shop lights; look at it in
  the light it will be used in.

## Ran here

- The sign and print schedules in this unit were run with
  `scripts/sign-size-check.mjs`. No printer, proofer or press is
  available here, so no proof was made or read; the method is from the
  standards pages above. Paid proofs and vendor quotes need the owner.

## Choosing

- Soft proof plus a hard proof of the brand-critical page: a catalogue
  or a pack. Misfit: a one-day event flyer.
- Press check: a long run of premium packaging. Misfit: under a few
  hundred copies; the saving is smaller than the trip [judgment].
- Digital print, sample on stock: short runs and large format. Misfit:
  a job that must match an offset reprint exactly; match to the
  offset profile.

## Quality gate

- The written vendor brief is confirmed by the vendor.
- Proof type matches the job's colour stakes.
- Proof signed against steps 1 to 6; Delta E tolerance recorded where
  brand colour is critical.
- Sign-off date and name are stored with the file.
