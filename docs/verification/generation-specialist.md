# Verification: generation-specialist pack

## What was built

A role pack at `skills/generation-specialist/`: a router, 29
playbooks, 56 frameworks, one template (`generation-plan`), two
checklists, four worked examples, and the UAE, tools and sources files
(96 files). Evals at `evals/generation-specialist/`: 29 files of
scenarios, rubrics and questions.

## Coverage map

- Choosing the model from routing data, and when a ranking is wrong:
  `playbooks/choose-the-model.md`, `frameworks/model-families.md`.
- Prompts for each family: `frameworks/picture-prompt-anatomy.md`,
  `frameworks/film-prompt-anatomy.md`, `playbooks/picture-prompt.md`,
  `playbooks/film-from-a-still.md`, `playbooks/film-from-words.md`,
  `playbooks/speech-to-camera.md`.
- References (product, character, style):
  `playbooks/references-and-consistency.md`,
  `frameworks/reference-roles.md`.
- Compositing the real product instead: `playbooks/composite-or-generate.md`.
- Stills before motion, first and last frames, camera words:
  `playbooks/film-from-a-still.md`, `frameworks/camera-and-motion-words.md`.
- Shots that succeed and shots that fail: `playbooks/design-a-shot.md`,
  `frameworks/fault-catalogue.md`.
- Settings and their cost: `playbooks/settings-and-cost.md`.
- People, likeness, consent: `playbooks/people-and-consent.md`.
- Dress, settings and gestures for the Emirates:
  `frameworks/emirates-dress-settings.md`, `uae.md`.
- Recipes for food, interiors, cars, fashion, property:
  `frameworks/recipes-food-and-interiors.md`,
  `frameworks/recipes-cars-fashion-property.md`.
- Changing the shot instead of trying again: `playbooks/after-a-refusal.md`.
- Writing the generation plan and its accept rows:
  `playbooks/write-the-generation-plan.md`, `frameworks/accept-rows.md`,
  `templates/generation-plan.md`.
- The interface's queues, refusals and limits:
  `playbooks/queues-and-limits.md`, `tools.md`.
- The first-attempt measure: `playbooks/audit-first-attempt.md`.

## Sources

Twenty-seven pages read on 2026-12-06: the makers' own guides for GPT
Image 2.6, Nano Banana 2.1 and Seedance 2.5 (the last as copied by
Higgsfield from ByteDance's guide), and Higgsfield's API and help pages.

## Checks

Line length passes. The pack validator passes every check but one, run
against a copy of the registry that holds a row for this pack: the
template check waits for the `generation-plan` artifact and the pack's row
in `org/packs.json`, which are part R's.

## What remains

- The `generation-plan` artifact and the pack's registry row (part R).
- The product's own first-attempt record, to replace judgement figures.
- The estimates in the examples are invented; real ones come from the host.

## Mastery build (2026-12-10)

Unit: the Arabic text test of a model.

- Playbook `skills/generation-specialist/playbooks/arabic-text-model-test.md`:
  a twelve-item test set in four length classes, method, six checks per
  sample, pass line, what a pass buys, record sheet. Linked from the router
  and from `frameworks/model-families.md`.
- Evals: questions Q26 to Q29 in `evals/generation-specialist/questions.md`.

Still to measure: no generation was made, so no model has a result. Each
model's verdict is to measure in the first real job that would otherwise
composite incidental Arabic. The pass line is a judgement to revise on that
job's data. The makers' pages were opened on 2026-12-10, once the
network was open: OpenAI's prompting guide, Google's Gemini API pages
and DeepMind's Nano Banana page, and Higgsfield's changelog. None names
an Arabic claim for GPT Image or Nano Banana. Nano Banana 3 (Higgsfield
2026-12-08) is confirmed on Google's pages and is in the
model families file. One tag remains: the Seedream 5.0 Pro Arabic claim, seen
on the changelog on 2026-12-06, is on no page now and no maker page
states it.

## Finishing pass (2026-12-11, round 58)

Checked by automated readers; no person checked anything.

- Router: every file in the pack is linked from `SKILL.md` and no
  link is dead. No file was removed; no source line was removed.
- Matrix: `docs/standards/skill-matrix-generation-specialist.md` is
  version 3, with a "Taught in" field on all 19 rows. Every named file
  exists. No state changed, since no tool run changed.
- Counts above are re-taken from the tree; the earlier ones
  (fourteen playbooks, ten frameworks) were stale.
- Checks: `node tools/validate-pack.mjs skills/generation-specialist`
  passes (96 files); line-length and tool tests are in the report.
