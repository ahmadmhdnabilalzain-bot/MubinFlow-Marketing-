# Verification note: account-manager pack

## What was built

A role pack for the Account Manager: router, 9 playbooks, 10
frameworks, 3 templates (`client-update`, `account-plan`, `escalation`),
4 worked examples on 4 fixture clients, 5 checklists (onboarding, strategy,
creative and social, reporting, brief standard), `uae.md`, `tools.md`,
`sources.md` with 35 sources, and evals (10 scenarios with rubric).

## Coverage map

- Brief and scope check: `playbooks/request-to-brief.md`,
  `checklists/brief-standard.md`
- Deliverable sign-off: `playbooks/deliverable-signoff.md`, three
  review checklists
- Weekly meeting: `playbooks/weekly-meeting.md`,
  `templates/client-update.md`
- Present and win sign-off: `playbooks/present-strategy.md`
- Feedback and revisions: `playbooks/feedback-rounds.md`,
  `frameworks/feedback-translation.md`
- Scope and change: `playbooks/scope-change.md`,
  `frameworks/negotiation-scope.md`
- Monthly report: `playbooks/monthly-report.md`
- Account health, retention, growth: `playbooks/account-health.md`,
  `frameworks/account-health-metrics.md`, `templates/account-plan.md`
- Escalation and difficult talks: `playbooks/escalation-talks.md`,
  `frameworks/bad-news-recovery.md`, `templates/escalation.md`
- Expectations and timelines: `frameworks/expectation-management.md`
- Stakeholders: `frameworks/stakeholder-mapping.md`
- Cadence, channels, messaging apps: `frameworks/communication-cadence.md`
- Approval SLAs and decision trail: `frameworks/approvals-trail.md`
- Commercial basics: `frameworks/commercial-basics.md`
- Project Manager split: `frameworks/working-with-pm.md`
- UAE angle: `uae.md`; tools: `tools.md`

## Checks

`node tools/validate-pack.mjs skills/account-manager` and
`node tools/check-lines.mjs` pass at the last commit.

## What remains

- Links to shared packs are deferred until those packs merge.
- Some facts are marked `[unverified]` or `[judgment]` where no page
  could be read or the figure is professional judgement: the Meta
  learning-phase figure, B2B reply-time benchmarks, the statutory
  late-interest position, UAE culture scores.
- Several sources were read through a summarising fetch tool; wording
  should be re-checked by the independent reviewer.
- Not yet taken: the fresh-agent eval run.

## Alignment pass (hand-offs standard)

- Added templates and a producing playbook for `work-request` and
  `change-order`; all templates carry the standard header, Open items and
  Hand-off sections; examples fill the header.
- Sign-off is recorded on the artifact (Sign-off line and Open items rows),
  not in a separate note. The Acting alone section uses the four columns.
- Dates, the working week, data-protection status and learning-phase figures
  now defer to their home packs (UAE market, compliance, ppc-specialist).

## Final round (templates and examples as one contract)

- Each template holds its whole structure in one fenced block; examples carry
  the template title, headings and header, with no commentary headings.
- Checklists are now: onboarding, strategy, creative and social, measurement,
  client report, dashboard, and the brief standard.
- `Acting alone` names the standing releases `routine-client-updates` and
  `client-reminder-templates`; the strategy order uses the `Approval` line.
