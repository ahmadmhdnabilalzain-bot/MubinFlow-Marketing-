# Verification note: client-onboarding

Branch `claude/kb-client-onboarding`. Facts checked on 2026-12-06.

## What was built

A role pack with 8 playbooks, 11 frameworks, 3 templates, 4 examples
(on all four fixture clients), 2 checklists, `uae.md`, `tools.md` and
`sources.md` (37 sources), plus 10 eval scenarios and a rubric in
`evals/client-onboarding/`.

## Coverage map

- Qualification, budget ratios, decline reasons: frameworks/
  qualification-and-budget-ratios.md, playbooks/triage-qualify-enquiry.md
- Question design and numbers a client withholds: frameworks/
  question-design.md, question-banks.md, playbooks/discovery-interview.md
- Goal to KPI tree: frameworks/goal-to-kpi-tree.md
- Competitors and ideal customer: frameworks/competitors-and-customers.md
- Brand asset inventory: frameworks/brand-asset-inventory.md
- Access models per platform, password rule: frameworks/
  platform-access-models.md, playbooks/collect-access-assets.md
- Data protection at intake, NDAs: frameworks/data-protection-at-intake.md
- Risk flags: frameworks/risk-flags.md
- First 14 days, channel expectations: frameworks/expectations-14-days.md
- Hand-off quality: frameworks/handoff-quality.md
- Baseline and tracking check: playbooks/baseline-snapshot.md
- Project setup, welcome, kickoff, contract check: the other playbooks
- UAE angle: uae.md. Tools and APIs: tools.md.

## Checks

- `node tools/validate-pack.mjs skills/client-onboarding`: pass.
- `node tools/check-lines.mjs`: pass.
- Seven links to shared packs are deferred until those packs merge.

## What remains

- Several facts are tagged `[unverified]`: pages that could not be
  opened or confirmed, and facts whose sources were dropped to keep
  `sources.md` within 300 lines.
- Abu Dhabi health and real-estate advertising rules, the media
  advertiser permit for brands, and the data-law executive
  regulations need primary-source confirmation.
- Financial and education advertising rules were not researched.
- An independent fact check and a fresh-agent eval run are pending.
