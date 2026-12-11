# Verification note: business-kit-designer

A role pack for the Business Kit Designer, `skills/business-kit-designer/`,
with its evals in `evals/business-kit-designer/`. Built in round 32,
unit BK1, from `docs/benchmarks/business-kit/`.

## What was built

- `SKILL.md` with the router, eight principles, definition of done,
  acting alone and escalation.
- 18 playbooks (one per kit item and per job), 10 frameworks (core order,
  five sector pages, bilingual options, spec table, formats and
  libraries, what we never state), 2 review templates, 2 checklists,
  2 worked examples, `uae.md`, `tools.md`, `sources.md` (11 sources).
- Evals: 12 scenarios and a rubric.
- Org entries: agent under the creative director, runtime model,
  release-policy file, packs row.

## Coverage map

- Profile by sector: `frameworks/profile-core-order.md`,
  `frameworks/sector-*.md`, `playbooks/write-the-company-profile.md`
- Client data sheet with a status per field:
  `playbooks/build-the-data-sheet.md`,
  `templates/review-client-data-sheet.md`
- Confirm-items gate: `playbooks/run-the-confirm-gate.md`,
  `frameworks/what-we-never-state.md`
- Every kit item: card, vCard and QR, stationery, signature, stamp,
  deck, brochures and folders, social and WhatsApp, invoice and
  quotation, signage: one playbook each
- Bilingual editions: `playbooks/set-the-bilingual-editions.md`,
  `frameworks/bilingual-options.md`
- Print hand-off: `playbooks/hand-off-to-print.md`,
  `frameworks/kit-spec-table.md`
- Editable sources: `playbooks/deliver-editable-sources.md`,
  `frameworks/formats-and-libraries.md`

## Checks

`node tools/validate-pack.mjs skills/business-kit-designer`,
`node tools/check-lines.mjs`, `node tools/check-org.mjs` and the generated
files check. Results are in the unit report.

## What remains

- No artifact is produced by this agent in the catalogue yet, so the
  packs row lists no template; the profile route adds its documents
  (profile brief, profile facts) and their templates.
- Facts from the round 29 study that this unit did not open again (the
  WhatsApp Business app, character limits, IDML) are tagged `[unverified]`
  or left out.
- Prices of paid tools were not read and are not stated.
