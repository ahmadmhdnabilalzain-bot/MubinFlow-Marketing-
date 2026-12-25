# Playbook: make a catalogue, report, tender, menu or template

Verified: 2026-12-14 (WCAG, typography and binding pages read today).

## Trigger

A client asks for a multi-page document of one of the types in this
unit. Output: the document file set, with a hand-in note.

## Inputs

Brief, the client's content and figures (client-held), brand files,
the buyer's or authority's rules where one applies, the printer's
spec (see [specify the print job](../f2/specify-the-print-job.md)).

## Steps

1. Name the type and open its framework:
   [catalogue](catalogue-structure.md),
   [annual report](annual-report-structure.md),
   [tender](tender-pack.md), [menu](menu-layout.md),
   [templates](office-templates.md). Done when the job note names it.
2. Ask who owns each governed fact (figures, permits, calories, prices)
   and the freeze date. Done when each has a named client owner.
3. Set the system once from
   [document typography](document-typography.md): body size, ratio,
   measure, leading, table style. Run `doc-checks.mjs scale` and
   `cpl`. Done when the two numbers are on the job note.
4. Place images by [image rules](image-rules.md); run `ppi` on each
   hero picture. Done when none is below its floor.
5. Contrast: run `contrast` on every text-on-colour pair. Done when
   body text is 4.5:1 or better [S7905].
6. Page count: run `pages` and adjust the grid so the total is a
   multiple of 4, or the printer's signature.
7. Build both languages, if both, as complete editions
   ([bilingual](../../playbooks/set-the-bilingual-editions.md)).
8. Confirm gate on every governed fact
   ([confirm gate](../../playbooks/run-the-confirm-gate.md)).
9. Export, preflight and hand off
    ([print hand-off](../../playbooks/hand-off-to-print.md)).
10. Write the hand-in note: type, files, checks run and their
    numbers, who confirmed each governed fact, open items.

## Quality gate

- Type chosen and framework named in the note.
- Scale, measure and leading numbers recorded.
- Every picture's ppi recorded; none under 150, hero at 300 or the
  exception written.
- Contrast run on every text-on-colour pair; body at 4.5:1 or better.
- Page count a multiple of 4 or the printer's rule.
- Each governed fact has a named owner and a written confirmation.
- No price in a technical tender volume; no unchecked claim; no
  claim of compliance or certification anywhere.
- Each chosen language complete, tested at the longest real text.

## Choosing

- A first draft for a decision: a three-page dummy with real text.
  Not the full book: a wrong grid costs a rebuild.
- A repeating monthly document: a template with styles. Not a
  one-off file.
- A one-off for a single print: layout in the DTP file. Not a Word
  template.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

"Sada Interiors" (invented), Sharjah, wants a 32-page catalogue.
Type: catalogue. Body 9.5 pt on 13 pt, 1.2 scale (`scale 9.5 1.2`);
column 85 mm, `cpl 85 9.5` in range; 24 products at 4 per page = 6
pages; with front matter 32 pages is a multiple of 4. Hero pictures
checked at `ppi`. Gate passed; the hand-in note lists the numbers.

## Sourced figures and traps

- Contrast: body text 4.5:1 or more, large text 3:1 [S7905]; the
  computed value is not rounded, so 4.499:1 fails [S7905].
- Line length: 45 to 75 characters in print [judgment] (Butterick
  allows to 90 [S7908]); the 85 mm column at 9.5 pt in the catalogue
  example is checked with `cpl`.
- Page count: a saddle-stitched book is a multiple of four, covers
  included [S17203]; the 32-page example is one.
- Trap: a report whose page count grows by two after sign-off; the
  printer's binding limit and the multiple of four decide the fix.
