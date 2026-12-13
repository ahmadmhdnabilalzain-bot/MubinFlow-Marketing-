# Verification note: operations-manager

Branch `claude/kb-operations-manager`. Role pack for the Operations
Manager (pipeline: Operations Agent).

## What was built

- `skills/operations-manager/`: SKILL.md router; 13 playbooks; 11
  frameworks; 2 templates (`ops-review`, `sop`); 3 examples; 5
  checklists; `uae.md`, `tools.md`, `sources.md` (65 sources).
- `evals/operations-manager/`: `scenarios.md` (10 scenarios) and
  `rubric.md`.

## Coverage map

- Jobs 1 to 10 of the brief: playbooks `ops-review`, `bottleneck`,
  `capacity-planning`, `sop-writing`, `tool-governance`,
  `automation-management`, `quality-system`, `vendors-freelancers`,
  `incident-response`, `cost-control`.
- Added: `sign-off-gates` (project-plan, landing-page-build,
  qa-report), `hiring-onboarding` and `confirm-resources` (new
  client: capacity, seats, access, start date).
- Acting alone: `SKILL.md` section and `frameworks/auto-adjust-ladder.md`.
- Flow metrics: `frameworks/flow-metrics.md`.
- Utilisation and queueing: `frameworks/utilisation-queues.md`.
- Theory of constraints: `frameworks/theory-of-constraints.md`.
- SOP anatomy, upkeep, when wrong: `playbooks/sop-writing.md`,
  `templates/sop.md`.
- Access management: `frameworks/access-management.md`,
  `checklists/access-review.md`.
- Tool selection, overlap, renewals: `frameworks/tool-selection.md`.
- Business continuity: `frameworks/business-continuity.md`.
- Ad account and page risk: `frameworks/ad-account-risk.md`.
- Resource models: `frameworks/resource-models.md`.
- Operating AI agents: `frameworks/ai-agent-operations.md`.
- Auto-adjust limits: `frameworks/auto-adjust-ladder.md`.
- Continuous improvement: `frameworks/continuous-improvement.md`.
- UAE angle: `uae.md`. Tools and APIs: `tools.md`.
- Worked examples with computed metrics: `examples/`.

## Checks

- `node tools/validate-pack.mjs skills/operations-manager`: one
  expected `length` failure (`sources.md` runs 513 lines, the old cap
  no longer applies); every other check passes.
- `node tools/check-lines.mjs`: pass.
- Links to shared packs are deferred until those packs merge.

## What remains

- Make (automation platform) API and retention were not verified and
  are marked as such in `tools.md`.
- Six statements are tagged `[unverified]`: facts recalled or
  seen only in search results and not confirmed on an opened page.
  They need a second pass.
- Several Wikipedia and vendor-blog sources are secondary; primary
  versions should replace them where they exist.
- Shared packs (`uae-market`, `compliance`, `measurement`) were not
  yet merged when this pack was written.

- Second pass: re-opened the Google Ads suspension, Meta account
  review, Asana limits, UAE data law and e-invoicing pages; the pack
  matches them.

- Alignment pass: `resource-confirmation` template and example added;
  release words and levels follow the hand-offs standard; the data
  regime, working-week and holiday facts now link to the `compliance`
  and `uae-market` packs; seven sources whose claims moved to those
  homes were removed from `sources.md`.

- Final round: templates hold their whole structure in one fenced block
  and the three examples carry the same headings; `resource-confirmation`
  has the parts People, Hours, Tools and Start date; release wording
  follows version 4 of the hand-offs standard.

- Examples pass: each example checked field by field against its
  template (versions whole numbers, dates YYYY-MM-DD, tables as Markdown
  tables, owners as agent ids, `client` or named people with role).

## Mastery build (2026-12-10)

- Client assurance: `frameworks/client-assurance.md`,
  `frameworks/questionnaire-answers-structure.md`,
  `examples/questionnaire-tharwa.md`,
  `checklists/client-assurance-review.md`.
- Cost lines: `playbooks/cost-per-piece-and-messages.md`, linked from
  `playbooks/cost-control.md`.
- Evals: scenarios 12 to 14 and rubric entries.

To measure: read on 2026-12-10: Gemini API terms (S67), Anthropic
commercial terms and trust centre (S68, S69), ElevenLabs compliance
portal (S70), u.ae data protection page (S71). Still unverified: the
federal law's Article 4 and the breach-notice regulations
(uaelegislation.gov.ae answered 403 on every path; the UAE Data Office
host did not connect), free-zone freelance licences, vendor payment
terms, tax-record retention, and the Make API. Meta's pricing page was
read (S66); the AED service rate is in the community-manager pack.
Check the questionnaire shape against a real buyer
form in the first real job.

## Finishing pass (round 58, checked by automated readers)

- Router: all 57 pack files are linked from `SKILL.md` (every
  playbook, framework, template, example and checklist), and no link
  is dead. No file was removed; no newer file covers another.
- Sources: every one of the 79 entries in `sources.md` is cited by a
  pack file; none removed. The "65 sources" count above is older.
- Skill matrix: rewritten with a "Taught in" field per row (OM01 to
  OM13) pointing at the pack files that teach it. OM11 and OM13 name
  what the pack does not yet teach (watch rules are code only; no
  retention schedule).
- Round 60: OM11 taught by `playbooks/watch-rules.md` and OM13 by
  `playbooks/retention-schedule.md` (both linked from `SKILL.md`, cited
  to S87, S71 and S79, with four new questions Q25 to Q28).
- Person lines reworded (round 60, decision 4er): every "a person
  signs, reads or releases" line now names whose it is. Kept as the
  owner's decisions: money, hires, contracts the Managing Director
  signs. Kept as the client's: the release (release level, LEDGER 4a)
  and standing releases. Checks that waited for a person now say
  automated readers (the Quality Reviewer role). Files: `SKILL.md`,
  `client-assurance.md`, `agency-financials.md`, the questionnaire and
  resource templates, `reviews-in-the-room.md`, `capacity-planning.md`,
  the sign-off, offboarding, vendor, tool, cost and automation
  playbooks, and the evals that named them.
- Checks: `validate-pack` pass (9 of 9 checks), `check-lines` and
  `node --test tools/*.test.mjs` as reported to the lead.
