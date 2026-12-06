# Verification note: copywriter pack

## What was built

- `skills/copywriter/`: 39 Markdown files: `SKILL.md` (router), 10
  playbooks, 15 frameworks, 1 template (`copy-deliverable`), 6 worked
  examples on three fixture clients plus Tharwa, 3 checklists,
  `uae.md`, `tools.md` and `sources.md` (37 sources).
- `evals/copywriter/`: `scenarios.md` and `scenarios-2.md` (11
  scenarios) and `rubric.md`.

## Coverage map

- Jobs 1 to 10: playbooks, one file each, named in the router.
- Voice-of-customer research: `frameworks/voice-of-customer.md`.
- Awareness stages: `frameworks/awareness-stages.md`.
- Structures and where they fail: `frameworks/copy-structures.md`.
- Headlines, hooks, calls to action: `frameworks/headlines-hooks-ctas.md`.
- Specificity, proof, substantiating claims:
  `frameworks/specificity-proof-claims.md`.
- Readability, scanning, microcopy:
  `frameworks/readability-scanning-microcopy.md`.
- Persuasion and manipulation: `frameworks/persuasion-and-manipulation.md`.
- Writing for search and AI answers:
  `frameworks/writing-for-search-and-ai.md`.
- Policy-safe wording: `frameworks/policy-safe-wording.md`.
- Testing copy: `frameworks/testing-copy.md`.
- Editing passes: `frameworks/editing-passes.md`.
- British house style: `frameworks/british-house-style.md`.
- Machine-written marks: `frameworks/machine-text-marks.md`.
- Translation, localisation, transcreation:
  `frameworks/localisation-transcreation.md`.
- Arabic craft: `frameworks/arabic-craft.md`.
- Character limits by placement: linked to `platform-specs`; the pack
  states none beyond those cited from a platform page in examples.
- UAE angle (bilingual layout, greetings, price wording, themes to
  avoid): `uae.md`, `frameworks/arabic-craft.md`.
- Tools: `tools.md`.

## Checks

- `node tools/validate-pack.mjs skills/copywriter`: PASS.
- `node tools/check-lines.mjs`: PASS.

## What remains

- Links to the shared packs (`uae-market`, `compliance`,
  `platform-specs`, `measurement`, `industry-playbooks`, `ai-search`)
  are deferred until those packs merge.
- Items tagged `[unverified]` need a primary source or a native
  reviewer: the Arabic greeting and phrase forms, gendered-address
  convention, Arabic spelling variants and hashtag conventions, flag
  commercial-use wording, sale-permit procedure, telemarketing and SMS
  details, and the status of dialect rules in advertising.
- The sources file holds 37 entries, the most the file limit allows;
  further sources read during research are not included.
- Arabic text in examples has not been reviewed by a native speaker.
- No Arabic readability check exists in the pack; the English formula
  does not apply.
