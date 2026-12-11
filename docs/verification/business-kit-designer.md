# Verification note: business-kit-designer

A role pack for the Business Kit Designer, `skills/business-kit-designer/`,
with its evals in `evals/business-kit-designer/`. Built in round 32
(unit BK1), rebuilt around the studied library in rounds 52 to 55 and
finished in round 56 (unit PB1). Everything below was checked by
automated readers and by tools; nothing says a person checked it.

## What the pack holds

- `SKILL.md`: role, the studied library, the five-step method, nine
  principles, definition of done, acting alone, escalation, router.
- 19 playbooks: the method (open the job, find the direction), the
  profile, the card and one per kit item and job.
- 22 frameworks: two judgement studies of the library
  (`studied-profiles.md`, `studied-cards.md`), Arabic setting and
  kashida, profile order, five sector pages, bilingual options, spec
  table, formats, what we never state, and the card and brochure
  libraries kept as production notes (stock, finish, folds, print
  lines), read after the direction is chosen.
- 2 review templates, 2 checklists, 2 worked examples (each with its
  direction and the default it left), `uae.md`, `tools.md`,
  `sources.md` (31 sources, each cited by a file in the pack).
- Evals: 14 scenarios and a rubric of judgement questions.
- Org entries: agent under the creative director, runtime model,
  release-policy file, packs row.

## Round 56 changes

- Pruned: nothing. No old file is covered by a newer judgement file:
  the studied-profile and studied-card files choose the direction and
  the production notes (card and brochure libraries, spec table,
  profile order) set stock, finish and order after it, and the new
  playbooks link to each of them. Every source line is still cited.
- Router checked: every file is reachable from `SKILL.md`; validation
  reports no dead or deferred link.
- Skill matrix rewritten against what the pack teaches and where
  (`docs/standards/skill-matrix-business-kit-designer.md`, version 2:
  19 rows; two added for the idea and for kashida; the reference set
  is the studied library).

## Coverage map

- The idea, the default, two builds: `playbooks/find-the-direction.md`,
  `frameworks/studied-profiles.md`, `frameworks/studied-cards.md`
- Profile: `playbooks/write-the-company-profile.md`,
  `frameworks/profile-core-order.md`, `frameworks/sector-*.md`
- Card: `playbooks/make-the-business-card.md`,
  `frameworks/card-library*.md`
- Arabic as Arabic, kashida: `frameworks/arabic-setting-and-kashida.md`,
  `playbooks/set-the-bilingual-editions.md`,
  `frameworks/bilingual-options.md`
- Data sheet and confirm gate: `playbooks/build-the-data-sheet.md`,
  `playbooks/run-the-confirm-gate.md`, `frameworks/what-we-never-state.md`
- Every other kit item: one playbook each
- Print and sources: `playbooks/hand-off-to-print.md`,
  `playbooks/deliver-editable-sources.md`, `frameworks/kit-spec-table.md`

## Checks run (round 56)

- `node tools/validate-pack.mjs skills/business-kit-designer`: PASS
- `node tools/check-lines.mjs`: line length ok (max 80)
- `node --test tools/*.test.mjs`: see the unit report for the count
- `packages/business-kit` vitest: 108 passed, 1 skipped (11 files)

## What remains

- The scored trial of the evals and of three fixture kits needs the
  automated readers' key (4eg); no row is marked built on that basis.
- The HTML profile pages are not yet the kit's default profile writer;
  the PDF profile has outlined text and no text layer (matrix K16).
- No printer proof, mail-client render or InDesign open has been done.
- Prices of paid tools were not read and are not stated.
