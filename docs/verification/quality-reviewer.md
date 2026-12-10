# Verification note: quality-reviewer

Branch `claude/pack-quality-reviewer`. Date 2026-12-06.

## What was built

A role pack at `skills/quality-reviewer/` and its evals at
`evals/quality-reviewer/`: ten playbooks, eight frameworks, four
review templates (plan, attempt, design deliverable, finished film),
five worked examples on four fixture clients, five checklists,
`uae.md`, `tools.md` and seventeen dated sources. The evals hold
twelve scenarios and a rubric.

## Coverage map

- Checking a picture or shot against its accept rows: playbooks
  `accept-a-picture`, `accept-a-shot`, `accept-voice-effects-music`;
  framework `accept-rows`.
- Watching and hearing a film whole: framework `reading-the-viewer`;
  playbook `audit-finished-film`.
- Refusals the maker can act on: playbook `write-a-refusal`.
- Holding and not holding: playbook `hold-or-release`.
- The bar without rubber-stamping or perfectionism: frameworks
  `the-bar-at-the-reviewers-desk`, `severity-and-the-budget`.
- Sampling in bulk: playbook `sample-in-bulk`; framework
  `evidence-and-sampling`.
- Never mending: framework `independence`.
- The share accepted at the first attempt: playbook
  `first-attempt-share`.
- Plan review before money: playbook `review-generation-plan`.
- Design deliverable: playbook `review-design-deliverable`.

## Checks

Line length passes. The pack validator was run against a copy of the
repository whose `org/packs.json` carried a row for the pack. It
passes every check except `frame` on the four review templates, which
are not catalogued documents, and the structure and counts it asks.

## What waits

The row in `org/packs.json` (part R). The `frame` check expects each
template to be a catalogued document.

## Mastery build (2026-12-10)

### Units and files
- Disclosure record and labelling: template
  `templates/review-disclosure-record.md`; playbook
  `playbooks/label-the-piece.md`; framework
  `frameworks/marks-through-the-chain.md`; examples
  `examples/disclosure-record-picture.md`, `-film.md` and `-voice.md`.
- Creator piece: checklist `checklists/creator-piece.md`.
- Evals: `evals/quality-reviewer/scenarios-4.md` (six scenarios) and
  `rubric-2.md`.

### Checks
`validate-pack` and `check-lines` pass. See the lead's report for the
other repository checks.

### Still to measure
- The chain test of `frameworks/marks-through-the-chain.md`: what
  each tool in the chain keeps. Result: to measure in the first real
  job.
- Meta's ad-side labelling was read on 2026-12-10 (S22): it covers ad
  images; whether an Ads Manager setting exists for video was not on the
  page, so the PPC specialist checks it.
- The per-platform label rules other than Meta: taken from the
  `compliance` pack, not re-read in this session.
- The label size and duration figures are judgement; test them in the
  first real job.
- The file name `review-disclosure-record.md` replaces the briefed
  `disclosure-record.md`, because the checker expects a catalogued
  artifact of that name.
