# M1 summary: craft maps for eight agents

Unit M1 of the craft-map work (`LEDGER.md` 4gt, 4gw). Agents:
managing-director, marketing-strategist, performance-lead,
account-manager, client-onboarding, project-manager,
operations-manager, costing-analyst. One map per agent sits beside
this file.

## Counts per agent

Topics, then held, thin, missing.

- managing-director: 84 topics; 34 held, 39 thin, 11 missing.
- marketing-strategist: 77 topics; 46 held, 26 thin, 5 missing.
- performance-lead: 73 topics; 38 held, 29 thin, 6 missing.
- account-manager: 65 topics; 36 held, 23 thin, 6 missing.
- client-onboarding: 65 topics; 36 held, 28 thin, 1 missing.
- project-manager: 70 topics; 40 held, 27 thin, 3 missing.
- operations-manager: 66 topics; 38 held, 25 thin, 3 missing.
- costing-analyst: 74 topics; 31 held, 35 thin, 8 missing.

Total: 574 topics; 299 held, 232 thin, 43 missing.

Each map has a "choosing the approach" domain (`LEDGER.md` 4gx): four topics per
agent on picking between options for a brief. Across the eight, 11 are held and
21 thin; none is missing. The common gap is a written fit, misfit and why-not
table per brief type, so a technique is chosen, not defaulted. Unit M1-15 below
closes it.

## How to read the result

The packs are strong on method, judgement rules and the UAE
angle for each role's core work: every agent holds more than a third of
its topics at working depth, and the held topics are the ones a
client meets every week (briefs, plans, sign-off, scope, status, cost
sheets, allocation). The gaps are of three kinds:

- Vendor and platform mechanics: click paths, settings, bidding and
structure, set-up of properties. The packs name the tool and its
limits but seldom teach it to the vendor's own documentation depth.
This is the largest group of thin topics.
- Specialist craft beyond the core: contracts, tax detail, security
controls, research design, production budgets, licence costing,
statistics and simulation.
- Soft craft at the top level: negotiation, presenting creative,
hostile clients, culture, closure and learning loops.

Method limits: topics are judged from file names, sizes and text
search, not from a line-by-line read of every file, so a THIN mark
means "check before building", and a HELD mark means a dedicated file
exists. Each map names its sources. No tool in any of the eight packs
is taught to vendor-documentation depth.

## Ranked units of work

Ranked by how often a UAE client's work would need them. Each unit
joins the per-agent units named in brackets (see the maps) and adds
new files only; no existing pack file is edited by this plan.

1. **M1-01 Platform set-up and tracking (24 topics).** [CO-1, PL-2]
Google, Meta, TikTok, Snap, LinkedIn, app-store, domain and email
set-up click paths; WhatsApp Business onboarding; tracking audit;
conversion setup per platform; offline upload; warehouse queries;
alert rules. Files: `client-onboarding/frameworks/setup-google.md`,
`setup-meta.md`, `setup-other-platforms.md`, `setup-domain-email.md`,
`checklists/tracking-audit.md`;
`performance-lead/frameworks/conversion-setup-by-platform.md`,
`bigquery-ad-data.md`, `playbooks/alert-rules.md`.
2. **M1-02 Paid-platform mechanics and account safety (25 topics).**
[PL-1, PL-4, PL-5] Google Ads campaign types, bidding, Performance
Max, search structure, shopping feeds; Meta structure; short-video
and B2B platforms; Microsoft and Apple; programmatic; verification;
appeals and billing. Files: `performance-lead/frameworks/
google-ads-mechanics.md`, `bidding.md`, `pmax.md`, `meta-structure.md`,
`short-video-and-b2b-platforms.md`, `programmatic.md`,
`verification.md`, `billing.md`, `playbooks/account-recovery.md`.
Note: the Meta pack is already a named unit in `LEDGER.md` 4gt;
avoid overlap with it.
3. **M1-03 Gulf client craft and persuasion (15 topics).** [AM-1, AM-3]
Meeting protocol with worked cases, names and titles, cross-cultural
teams, gifts and hospitality, large-buyer and government
procurement, hostile clients, negotiation moves, presenting
creative, creative-brief craft, numbers storytelling. Files:
`account-manager/frameworks/gulf-meeting-protocol.md`,
`cross-cultural-teams.md`, `large-buyer-procurement.md`,
`negotiation-moves.md`, `creative-brief-craft.md`,
`playbooks/difficult-client.md`, `present-creative.md`.
4. **M1-04 Contracts, pricing and negotiation (23 topics).** [MD-1,
CA-3] MSA structure, liability and insurance, IP and AI-output
rights, termination, collections and disputes, DPAs, confidentiality
and non-compete, procurement forms, spec-work policy, value-based
pricing, price research, discount ladders, cost-to-serve, rises.
Files: `managing-director/frameworks/contract-terms.md`,
`negotiation.md`, `liability-and-insurance.md`,
`collections-and-disputes.md`, `checklists/msa-review.md`,
`templates/client-ai-policy.md`; `costing-analyst/frameworks/
price-research.md`, `discount-ladder.md`, `cost-to-serve.md`.
5. **M1-05 Production and licence costing, estimating science (19
topics).** [CA-1, CA-2] Film budget structure, UAE crew and permit
tables, talent and usage, music, stock and font licences, print,
influencer fees, estimate classes, Monte Carlo, calibration,
contingency, standard costing. Files: `costing-analyst/frameworks/
production-budget-structure.md`, `usage-and-buyouts.md`,
`licence-costing.md`, `uae-production-rates.md`,
`estimate-classes.md`, `cost-simulation.md`,
`estimate-calibration.md`, `scripts/cost-simulate.mjs`.
6. **M1-06 Research, brand and strategy toolkit (31 topics, split
in two if too large).** [MS-1, MS-2, MS-3] Brand architecture,
purpose and identity, tracker design, distinctive assets, voice
strategy; sampling, questionnaires, interviews, conjoint and price
research, MMM scoping; SWOT, PESTLE, five forces, Ansoff, category
design, board memo, budgeting method, OKRs. Files:
`marketing-strategist/frameworks/brand-architecture.md`,
`brand-tracking.md`, `voice-strategy.md`, `survey-design.md`,
`price-research.md`, `mmm-scoping.md`, `interview-method.md`,
`strategy-tools.md`, `category-design.md`, `playbooks/brand-audit.md`,
`board-memo.md`.
7. **M1-07 Project planning toolkit and delivery types (24 topics).**
[PM-1, PM-2, PM-3, PM-5] Charter and business case, resource
levelling, schedule-risk simulation, agile planning, UAE lead-time
table, event, website and production delivery, closure, lessons
register, quality plan, procurement. Files: `project-manager/
frameworks/project-charter.md`, `resource-levelling.md`,
`schedule-risk-simulation.md`, `agile-for-marketing.md`,
`lead-times-uae.md`, `lessons-register.md`, `quality-plan.md`,
`procurement.md`, `playbooks/event-delivery.md`,
`website-delivery.md`, `production-coordination.md`,
`project-closure.md`.
8. **M1-08 Growth, retention and money talk (11 topics).** [AM-2,
AM-4] Renewal motion, QBR, NPS and pulse checks, upsell method,
price-rise talk, year-end learning loop, invoicing and overdue
conversations, clause reading, AI talk-tracks. Files:
`account-manager/playbooks/renewal.md`, `qbr.md`, `chase-payment.md`,
`frameworks/client-satisfaction.md`, `clause-reading.md`,
`templates/qbr.md`.
9. **M1-09 Agency finance and UAE administration (20 topics).**
[MD-2, OM-3] 13-week cash, client profitability, valuation, VAT
practice, corporate-tax detail, licence choice, banking and
processors, media credit, pay bands; visas, insurance, substance
and owner filings, purchase approval, AP and AR, month-end close.
Files: `managing-director/frameworks/cash-model.md`,
`uae-agency-tax.md`, `valuation-and-exit.md`, `banking-and-credit.md`,
`scripts/cash-13-week.mjs`; `operations-manager/playbooks/
uae-hr-admin.md`, `month-end-close.md`, `frameworks/
procure-to-pay.md`.
10. **M1-10 Security, continuity and AI operations (25 topics).**
[OM-1, OM-2, MD-4] Security control list, secrets and devices,
restore drills, vendor-risk register, prompt and evaluation ops,
agent observability, workflow-tool settings, continuity,
insurance, client due diligence, conflicts. Files:
`operations-manager/frameworks/security-controls.md`,
`secrets-and-devices.md`, `prompt-and-eval-ops.md`,
`agent-observability.md`, `playbooks/restore-and-recovery-drill.md`,
`templates/vendor-risk-register.md`; `managing-director/frameworks/
continuity-and-security.md`, `checklists/client-due-diligence.md`.
11. **M1-11 B2B, retail, PR and loyalty (10 topics).** [MS-4]
Account-based marketing, trade and shopper marketing, PR and
comms, loyalty design, multi-location, government campaigns,
regulated-sector routine, operating model. Files:
`marketing-strategist/frameworks/abm.md`, `pr-and-comms.md`,
`loyalty-design.md`, `trade-marketing.md`.
12. **M1-12 Onboarding discovery and intake risk (15 topics).**
[CO-2, CO-3] KYC and sanctions, conflicts log, sector budget
norms, data migration, workshop method, brand audit, 30-60-90
plan, time to value, client education. Files:
`client-onboarding/frameworks/client-due-diligence.md`,
`data-migration.md`, `time-to-value.md`, `playbooks/
discovery-workshop.md`, `success-plan-90.md`.
13. **M1-13 Improvement methods and agency strategy (17 topics).**
[OM-4, MD-3, MD-4 part] Lean value streams, SPC, root cause, KPI and
OKR design, service management, rival-agency watch, strategy test,
scenarios, annual plan, agency brand, pay and culture. Files:
`operations-manager/frameworks/lean-value-stream.md`, `spc.md`,
`rca.md`, `service-management.md`; `managing-director/frameworks/
rival-watch.md`, `strategy-test.md`, `scenarios.md`,
`pay-and-incentives.md`, `culture.md`, `playbooks/annual-plan.md`,
`agency-brand.md`.
14. **M1-14 Open-source tool depth (about 16 tools).** [MD-5, PM-4,
OM-2 part] Vendor-level settings for the tools the agency may run
free: an open-source task tool, accounting or ERP, CRM, workflow
automation, signature, time tracking, backup, status and
monitoring. Needs an owner decision on which products; paid
products (marked in each map as "needs the owner") stay out until
approved. Files: `tools/` pages in each role's pack.

Sizes run from 10 to 31 topics, as the brief asks, with M1-11 and M1-08
at the lower edge and M1-06 at the upper.

15. **M1-15 Choosing the approach (21 topics).** All eight agents.
One fit, misfit and why-not frameworks file per agent, for the
thin topics in its "choosing the approach" domain, for example
`performance-lead/frameworks/campaign-choice.md`,
`managing-director/frameworks/package-fit.md`,
`project-manager/frameworks/recovery-options.md`.

## Held in full across the eight

No unit is needed for: proposals and tenders; pricing models and
packages; stakeholder and expectation management; escalation; change
control; earned value; critical path; capacity and flow; sign-off
sampling; access and retention; the cost-sheet method; allocation and
marginal returns; lift tests and geo power.

## Decisions for the owner

- Which paid tools, if any, the agency buys for the roles above
(accounting, CRM, ad intelligence, DSP access, production
budgeting). Each map lists them as "needs the owner".
- Nothing else in these maps changes what the public sees, spends
money or contacts people.

