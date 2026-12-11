# Verification note: account-manager pack

## What was built

A role pack for the Account Manager: router, 16 playbooks, 14
frameworks, 6 templates (`client-update`, `account-plan`, `escalation`,
`work-request`, `change-order`, `agency-recommendation`), 6 worked
examples on fixture clients, 11 checklists, `uae.md`, `tools.md`,
`sources.md` with 38 sources, and evals (scenario and rubric sheets
for the base, bar and client-experience sets).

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
- Production hand-over: `playbooks/production-handover.md`
- Integrated campaign: `playbooks/integrated-campaign.md`
- Pitch support: `playbooks/pitch-support.md`
- Team leadership: `playbooks/team-leadership.md`
- Partnerships and GCC: `playbooks/partnerships-and-gcc.md`
- Standalone orders: `playbooks/standalone-service-orders.md`
- Financials, sizing, memo, context: `frameworks/account-financials.md`,
  `estimate-and-phase.md`, `bilingual-memo.md`, `client-context.md`
- UAE angle: `uae.md`; tools: `tools.md`

## Round 58 finishing pass

- Router: every file in the pack is linked from `SKILL.md`; no link is
  dead. No file was removed: no newer judgement file covers another.
- Sources: all 38 sources are cited by a pack file; none removed.
- Matrix: `skill-matrix-account-manager.md` now has a "Taught in" field
  per row naming the file that teaches it. AM13 (offboarding) was not
  taught then.
- Coverage added to the map below: production hand-over, integrated
  campaign, pitch support, team leadership, partnerships and GCC,
  standalone orders, account financials, estimate and phase, bilingual
  memo, client context.
- Everything here was checked by automated readers and tools only.
- Round 59: AM13 is now taught in `playbooks/offboarding.md` (sources
  S39, S40; questions Q19, Q20). Person lines that had a person release
  work now say the client releases it (release level, LEDGER 4a); those
  that had a person check work name the automated reader or pack;
  owner decisions are worded as the owner's.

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
  should be re-checked by a second automated reader.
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
