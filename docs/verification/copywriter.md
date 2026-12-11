# Verification note: copywriter pack

## What was built

- `skills/copywriter/`: 66 Markdown files (counted in round 58):
  `SKILL.md` (router), 17 playbooks, 31 frameworks, 2 templates, 8
  worked examples, 4 checklists, `uae.md`, `tools.md` and `sources.md`
  (121 sources). The first build was 39 files; later rounds grew it.
- `evals/copywriter/`: 20 files of scenarios, questions and rubrics.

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

- `node tools/validate-pack.mjs skills/copywriter`: PASS (see the
  round 58 section for the current run).
- `node tools/check-lines.mjs`: PASS.

## What remains

- Links to the shared packs (`uae-market`, `compliance`,
  `platform-specs`, `measurement`, `industry-playbooks`, `ai-search`)
  are deferred until those packs merge.
- Items tagged `[unverified]` need a primary source or the
  reader panel (`reader-panel`): the Arabic greeting and phrase forms,
  gendered-address
  convention, Arabic spelling variants and hashtag conventions, flag
  commercial-use wording, sale-permit procedure, telemarketing and SMS
  details, and the status of dialect rules in advertising.
- `sources.md` is long because it holds every source; the checker
  now passes its length rule.
- Second pass: key figures re-read on opened pages (Dubai medical
  advertising standard, Gmail and Yahoo sender rules, WhatsApp template
  categories, responsive search ad limits, UAE consumer protection and
  public holidays pages); `SKILL.md` gained `## Acting alone`.
- Arabic text in examples has not been checked by a native reader;
  the pack's Arabic checks were run by automated readers only.
- No Arabic readability check exists in the pack; the English formula
  does not apply.

## Alignment pass

- `SKILL.md`: `## Acting alone` in four columns; release, sign-off and
  client approval used in the standard's senses.
- Template and examples carry the hand-off frame (header, Open items,
  Hand-off).
- `uae.md` reduced to craft consequences with links to the compliance
  and `uae-market` packs for law, permits, consent and dates; sources
  that duplicated those homes were removed (70 remain).
- Video hook set at 3 seconds; subject lines follow the CRM pack's rule.
- Meta health page re-stated from its 23 July 2026 wording.

## Final round

- Template holds its structure in one fenced block; the six examples
  carry its headings; assets are named in an Assets section.
- Creative ids follow the measurement pack pattern and share one id per
  concept across languages.

- Second examples pass: six examples now give one block per asset id and
  language with the template's fields; claims logs are tables; owners and
  dates follow standard version 6; the Ramadan example is split into an
  email deliverable and a WhatsApp deliverable.

## Mastery build (2026-12-10)

Units and files:

- Creator-led hooks and scripts: `playbooks/creator-scripts.md`.
- Copy patterns for a modular kit:
  `frameworks/copy-patterns-at-scale.md`.
- Radio copy, :30 and :15, one voice, call to action, bilingual timing:
  `playbooks/radio-copy.md`.
- Questions: `evals/copywriter/questions-mastery.md` (13).
- Router in `SKILL.md` gained three items; `sources.md` gained S73 to S75.

To measure in the first real job:

- Words per second in Arabic and English radio reads (record sheet in
  the radio playbook); the Arabic word budget is a working figure.
- The four-of-five recall pass line for radio.
- Creator hook comparison across two creators.
- Share of kit crossings that fail the swap test.

Read on 2026-12-10: the Meta text-generation limit and its language
list (S88), TikTok's creative glossary (S87), the Pellegrino 2011
abstract (S89) and Radiocentre's clearance page (S90). Still
`[unverified]`: the Arabic seasonal greetings, the dialect rule history
and Arabic typography points in `frameworks/arabic-craft.md`, which are for
the reader panel; TikTok's help article on creative best practices
returned only a glossary. The full Pellegrino paper was not read, only
its abstract; Radiocentre is a UK body and no UAE clearance page was
found. The station-language mapping needs the media plan.

## Finishing pass (round 58)

- Router: every one of the 65 files under `skills/copywriter/` other
  than `SKILL.md` is linked from `SKILL.md`; no link is dead.
- Nothing removed: no file is covered by a newer judgement file.
- Sources: all 121 entries in `sources.md` are cited by at least one
  file; none removed.
- `docs/standards/skill-matrix-copywriter.md` is version 3: each of
  the 19 rows has a Taught in field naming the files that teach it.
  No state changed, because no tool run changed. C14 (names and
  taglines) and C16 (press and announcements) have no teaching file
  and say so.
- Lines in the pack that say a person reads, approves or checks
  something, left unchanged and reported to the lead:
  `playbooks/founder-led-scripts.md` line 45 ("A person reads the
  take against the claims log"); `frameworks/arabic-address-gender.md`
  lines 20 and 75 (a reviewer checks the address choice);
  `checklists/arabic-review.md` line 57 (reviewer name and date, or
  "not reviewed"); `evals/copywriter/scenarios-assessment.md` line 29
  ("A person reads it"). Sign-off by the Creative Director is the
  agency's own flow and is not counted here.
- Checks: `validate-pack` PASS (13 checks); `check-lines` PASS; tool
  tests 638 of 644 pass, and the 6 failures also fail on the base
  branch, outside this unit. Everything above was checked by
  automated readers.

## Round 59

- New playbooks: `playbooks/names-and-taglines.md` (C14) and
  `playbooks/press-and-announcements.md` (C16), linked from `SKILL.md`,
  with sources S133 to S138. Studied work: the iPhone announcement
  (read 2026-12-11), Nike's line and Watkins's naming tests (not
  re-read; marked tier X). Matrix rows C14 and C16 now name them.
- Person lines (4er) rewritten to name the automated reader:
  `founder-led-scripts.md` (claims gate), `arabic-address-gender.md`
  (`arabic-check`), `arabic-review.md` (reader-panel result),
  `scenarios-assessment.md` (automated readers). The client's own
  approvals stay, worded as the client's.
- Evals: four questions added to `evals/copywriter/questions.md`.
