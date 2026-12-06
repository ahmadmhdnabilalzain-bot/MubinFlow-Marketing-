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
- Items tagged `[unverified]` need a primary source or a native
  reader: the personal-attributes advert rule on Meta, the TikTok
  advert wording (neither page opened), the new dirham symbol, the
  status of the Emirati dialect plan and the official wording of
  National Day greetings.
- Grammar rules rest on the editor's own knowledge, tagged
  `[judgment]`; Arabic-Arabic dictionaries are listed in `tools.md` for
  checking a word.
- The agent cannot hear: no check in the pack confirms how a voice
  sounds; each is handed to a person.
- The contract's rule that written formats use one digit family does
  not allow the exception in the Sahaab example (a tappable phone
  number, a price on a button and codes in Western digits).
