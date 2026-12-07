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
