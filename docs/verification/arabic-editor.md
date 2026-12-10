# Verification note: arabic-editor pack

## What was built

- `skills/arabic-editor/`: `SKILL.md` (router), 9 playbooks, 13
  frameworks, 1 template (`arabic-brand-sheet`), 3 examples (the Rimal
  and Sahaab brand sheets, a ranked review of a bilingual Daleel
  advert), 8 checklists, `uae.md`, `tools.md` and `sources.md` (26
  sources).
- `evals/arabic-editor/`: `scenarios.md`, `scenarios-2.md` and
  `scenarios-3.md` (19 scenarios) and `rubric.md`.

## Coverage map

- Build the Arabic brand sheet: `playbooks/build-arabic-brand-sheet.md`.
- Review written copy, bilingual equivalence, titles and graphics,
  voice scripts, generated speech, replies and community text,
  transcreated adverts, disagreement with the author: one playbook each.
- Registers, machine and translated Arabic, spelling and agreement,
  diacritics, numerals and dates, mixed-direction lines, names, gender
  and address, religious and cultural phrases, sector vocabulary,
  punctuation, writing for the ear, severity: one framework each.
- One checklist per kind of review, and one for the sheet.
- The UAE angle: `uae.md`. Tools and limits: `tools.md`.

## Checks

- `node tools/validate-pack.mjs skills/arabic-editor`: PASS.
- `node tools/check-lines.mjs`: PASS.
- `npm run check`: PASS.

## What remains

- All Arabic in the pack, the examples and the evals was written and
  checked by a model. A native reader's pass is still needed before it
  is relied on.
- Checked on 2026-12-10: Meta's personal-attributes rule (read), the
  dirham symbol (Central Bank release and Unicode 18.0), the Netflix
  general requirements page (does not say whether spaces count), and
  the kashida clash (settled in the marks framework, rule 5). The
  National Day wording is now a procedural instruction, tagged
  `[judgment]`.
- Still `[unverified]`: TikTok's advert wording (the page returned 200
  with no readable text) and the scope of the Emirati dialect rule (a
  2026 press report only; no regulator page read).
- Grammar rules rest on the editor's own knowledge, tagged
  `[judgment]`; Arabic-Arabic dictionaries are listed in `tools.md` for
  checking a word.
- The agent cannot hear: no check in the pack confirms how a voice
  sounds; each is handed to a person.
- The contract's rule that written formats use one digit family does
  not allow the exception in the Sahaab example (a tappable phone
  number, a price on a button and codes in Western digits).

## Mastery build (2026-12-10)

Unit: Arabic lettering, on-screen type and subtitles in motion.

- Playbook
  `playbooks/review-lettering-and-subtitles-in-motion.md`:
  reading speed, line breaks, marks, numbers, mixed direction, letters in
  motion, broadcaster-versus-sheet decisions, a worked example. Linked from
  the router. Source S27 added (Netflix Arabic timed-text guide, read
  2026-12-10).
- Evals: scenarios 20 to 22 in `evals/arabic-editor/scenarios-4.md`, with
  `rubric-4.md`.

Still to measure: only one broadcaster's guide could be read, and it is a
streaming platform's house rule; no UAE broadcaster's or regulator's
subtitle guidance was found or opened. Whether the stated limits count
spaces is not confirmed. The note on how editing tools shape Arabic
letters rests on judgement. The Netflix guide puts a kashida before a
figure in ordinals, which the pack's marks framework does not allow in
client copy; the playbook says which rule governs. The Arabic in the
playbook, its example and the scenarios was written by a model and needs
a native reader's pass.
