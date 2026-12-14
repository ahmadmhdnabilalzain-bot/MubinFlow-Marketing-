# Craft map: operations-manager

Unit M1. Scope: how an AI-operated agency runs day to day: capacity,
quality, tools, access, vendors, incidents, service levels, cost
control, corporate admin and client assurance in the UAE.

## How this map was built

Topics come from the profession's own sources, not from the pack:

- Goldratt, The Goal; Little, Reinartsen's flow work; Anderson,
Kanban; Ohno and the Toyota production system; Womack and Jones,
Lean Thinking; ASQ Six Sigma Green Belt body of knowledge.
- ISO 9001 (quality), ISO 27001 (information security), ISO 22301
(continuity) and SOC 2 trust criteria, used as topic lists only.
- ITIL 4 practices (incident, change, service level, request,
knowledge) and Google SRE books (error budgets, post-mortems).
- Agency operations guides: AMI and Workamajig operations notes;
COO and head-of-operations job descriptions (agency, UAE).
- Management accounting and financial operations syllabi (AP, AR,
cash control, month-end close).
- UAE admin: labour, visa, wage-protection, insurance, licence,
corporate-tax and data-protection requirements as listed in the
pack's `sources.md`.

`~` is `skills/operations-manager/`. HELD: dedicated file at working
depth. THIN: present but missing the stated part. MISSING: no text.
Judged by file names, sizes and text search of the loaded packs.

Topics: 66. Held: 58. Thin: 6. Missing: 2.

## 1 Capacity, flow and improvement

- HELD: Capacity planning (~playbooks/capacity-planning.md,
  ~scripts/capacity-check.mjs)
- HELD: Utilisation and queues (~frameworks/utilisation-queues.md)
- HELD: Flow metrics (~frameworks/flow-metrics.md)
- HELD: Theory of constraints and bottleneck work
  (~frameworks/theory-of-constraints.md, ~playbooks/bottleneck.md)
- HELD: Resource models and confirming resources
  (~frameworks/resource-models.md, ~playbooks/confirm-resources.md)
- HELD: Continuous improvement (~frameworks/continuous-improvement.md)
- HELD: Lean method: value-stream mapping, waste, kaizen
  (~frameworks/continuous-improvement.md). Lacks: a value-stream map method for
  agency work and named wastes
  Filled in L5: `operations-manager/library/l5/lean-value-stream.md`
- HELD: Statistical process control and Six Sigma tools
  (~scripts/agreement-kappa.mjs). Lacks: control charts, capability, DMAIC steps
  Filled in L5: `operations-manager/library/l5/spc.md`,
  `operations-manager/scripts/spc-chart.mjs`
- HELD: Root-cause analysis (5 whys, fishbone) (~playbooks/quality-system.md).
  Lacks: worked method and when each tool fits
  Filled in L5: `operations-manager/library/l5/rca.md`
- HELD: Operations review (~playbooks/ops-review.md, ~templates/ops-review.md)
- HELD: Meeting retro (~playbooks/meeting-retro.md)
- HELD: KPI and OKR design for operations (~playbooks/ops-review.md). Lacks:
  operational KPI tree, target-setting, review cadence
  Filled in L5: `operations-manager/library/l5/kpi-okr.md`

## 2 Quality and service

- HELD: Quality system (~playbooks/quality-system.md)
- HELD: Sign-off gates (~playbooks/sign-off-gates.md,
  ~checklists/signoff-project-plan.md)
- HELD: Sampling and agreement checks (kappa, draws)
  (~scripts/agreement-kappa.mjs, ~scripts/signoff-draw.mjs)
- HELD: Reviews in the room (~playbooks/reviews-in-the-room.md)
- HELD: Client service levels (~playbooks/client-service-levels.md)
- HELD: Service levels in Arabic work (~playbooks/service-levels-arabic.md)
- HELD: SOP writing (~playbooks/sop-writing.md, ~templates/sop.md)
- HELD: Watch rules and alerting (~playbooks/watch-rules.md)
- HELD: Scope and change orders (operational view)
  (~playbooks/scope-and-change-orders.md, ~scripts/change-price.mjs)
- HELD: Incident management: severity, comms, post-incident review
  (~playbooks/incident-response.md). Lacks: SRE-style blameless review and error
  budgets
  Filled in L5: `operations-manager/library/l5/service-management.md`
- HELD: Problem and knowledge management (ITIL) (~playbooks/quality-system.md).
  Lacks: a known-error log and knowledge base routine
  Filled in L5: `operations-manager/library/l5/service-management.md`
- HELD: Service catalogue and request handling
  (~playbooks/client-service-levels.md). Lacks: request types, intake queue, SLA
  clock rules
  Filled in L5: `operations-manager/library/l5/service-management.md`
- MISSING: Customer-support operations for end clients (client's own inbox) ( ).
  Lacks: response SLAs and escalation for a client's customers

## 3 Tools, automation and AI operations

- HELD: Tool selection (~frameworks/tool-selection.md)
- HELD: Tool governance (~playbooks/tool-governance.md)
- HELD: AI agent operations (~frameworks/ai-agent-operations.md)
- HELD: Auto-adjust ladder (~frameworks/auto-adjust-ladder.md)
- HELD: Automation management (~playbooks/automation-management.md)
- HELD: Cost per piece and per message
  (~playbooks/cost-per-piece-and-messages.md)
- HELD: Cost control (~playbooks/cost-control.md)
- HELD: Workflow automation tools (n8n, Zapier, Make) (~tools.md,
  ~playbooks/automation-management.md). Lacks: vendor-level node and trigger
  settings, error handling, retries
  Filled in G12: `operations-manager/library/g12/workflow-n8n-settings.md`.
  Filled in M4: `operations-manager/library/m4/workflow-open-source.md`.
- HELD: Prompt, model and evaluation operations
  (~frameworks/ai-agent-operations.md, ~frameworks/tool-selection.md). Lacks:
  prompt versioning, regression evals, drift watch, rollback
  Filled in G12: `operations-manager/library/g12/prompt-and-eval-ops.md`.
- HELD: Agent observability: logs, traces, cost dashboards
  (~frameworks/ai-agent-operations.md). Lacks: trace schema, dashboards, alert
  thresholds
  Filled in G12: `operations-manager/library/g12/ai-run-observability.md`.
- THIN: SaaS inventory, seat and renewal management
  (~playbooks/tool-governance.md). Lacks: a licence register with owners,
  renewal dates and cancel rules
- HELD: Data backup, restore tests and retention testing ( ). Lacks: RTO and
  RPO targets, restore drills
  Filled in G12: `operations-manager/library/g12/restore-and-recovery-drill.md`.
  Filled in M4: `operations-manager/library/m4/backup-restic-borg.md`.

## 4 Security, access and continuity

- HELD: Access management (~frameworks/access-management.md,
  ~checklists/access-review.md)
- HELD: Ad-account risk (~frameworks/ad-account-risk.md)
- HELD: Client assurance and security questionnaires
  (~frameworks/client-assurance.md,
  ~templates/security-questionnaire-answers.md)
- HELD: Business continuity (~frameworks/business-continuity.md)
- HELD: Retention schedule (~playbooks/retention-schedule.md,
  compliance/media-access-and-retention.md)
- HELD: Data protection in operations (compliance/data-protection.md,
  compliance/data-breach-communications.md)
- HELD: Information-security management (ISO 27001 Annex A style controls)
  (~frameworks/client-assurance.md). Lacks: a control list the agency can
  truthfully claim, with evidence
  Filled in G12: `operations-manager/library/g12/security-controls.md`.
- HELD: Password, secrets and key management (~frameworks/access-management.md).
  Lacks: vault set-up, rotation, secret scanning
  Filled in G12: `operations-manager/library/g12/secrets-and-devices.md`.
- HELD: Endpoint, device and network basics (~frameworks/access-management.md).
  Lacks: device rules, patching, remote work
  Filled in G12: `operations-manager/library/g12/secrets-and-devices.md`.
- HELD: Third-party and sub-processor risk (~playbooks/vendors-freelancers.md).
  Lacks: vendor due-diligence scoring and a register
  Filled in G12: `operations-manager/library/g12/vendor-risk-register.md`.
- HELD: Disaster recovery exercises (~frameworks/business-continuity.md). Lacks:
  tabletop scripts and results log
  Filled in G12: `operations-manager/library/g12/restore-and-recovery-drill.md`.

## 5 People, vendors and admin (UAE)

- HELD: Hiring and onboarding (~playbooks/hiring-onboarding.md)
- HELD: Team leadership (~playbooks/team-leadership.md)
- HELD: Vendors and freelancers (~playbooks/vendors-freelancers.md)
- HELD: Client offboarding (~playbooks/client-offboarding.md)
- HELD: Corporate admin calendar (licence, tax, VAT, insurance dates)
  (~frameworks/corporate-admin-calendar.md)
- HELD: Agency financials for operations (~frameworks/agency-financials.md)
- HELD: UAE HR administration: visas, Emirates ID, wage protection (~uae.md,
  ~playbooks/hiring-onboarding.md). Lacks: a step list and timeline per visa and
  labour-card route
  Filled in G12: `operations-manager/library/g12/uae-hr-admin.md`.
- THIN: Health insurance and benefits administration
  (~frameworks/corporate-admin-calendar.md). Lacks: mandatory-cover rules by
  emirate and dependants
- THIN: Economic substance, beneficial-owner and licence filings
  (~frameworks/corporate-admin-calendar.md). Lacks: filing steps, penalties, who
  files
- HELD: Procurement: purchase orders, approvals and spend limits (~uae.md).
  Lacks: a purchase-approval ladder and vendor onboarding form
  Filled in G12: `operations-manager/library/g12/procure-to-pay.md`.
- HELD: Accounts payable and receivable workflow
  (~frameworks/agency-financials.md). Lacks: invoice-to-pay steps, three-way
  match, collections log
  Filled in G12: `operations-manager/library/g12/procure-to-pay.md`.
- HELD: Month-end close and reporting (~frameworks/agency-financials.md). Lacks:
  a close checklist and accrual rules
  Filled in G12: `operations-manager/library/g12/month-end-close.md`.
- MISSING: Facilities, workspace and equipment ( ). Lacks: co-working versus
  lease, equipment, insurance
- THIN: Contractor and freelancer legal status in the UAE
  (~playbooks/vendors-freelancers.md). Lacks: permit and invoicing rules for
  freelancers

## Choosing the approach

Does the pack teach how to pick between options for a given brief
(fit, misfit, why not the alternatives)? Rule: `LEDGER.md` 4gx,
techniques are never defaults.

- HELD: Choosing tools (~frameworks/tool-selection.md)
- HELD: Choosing what to automate and how far
  (~frameworks/auto-adjust-ladder.md)
- THIN: Choosing SOP or judgement for a task (~playbooks/sop-writing.md). Lacks:
  a rule for when a rule fits
- THIN: Choosing freelancer, vendor or agent for capacity
  (~playbooks/vendors-freelancers.md). Lacks: a decision table with why-not

## Tools a top operations manager uses

- Workflow automation (n8n open-source, Zapier and Make paid): n8n
usable; paid need the owner. Pack: category (`~tools.md`), no node
depth.
- Task and ticket systems (Plane, OpenProject open-source; Jira paid):
usable. Pack: generic.
- Monitoring and logging (Grafana, Loki, Sentry free tiers): usable.
Pack: `~frameworks/ai-agent-operations.md` names signals, not set-up.
- Secrets and identity (Bitwarden open-source, Google Workspace,
Keycloak): usable. Pack: access model, no vendor settings.
- Backup and restore (restic, rclone): open-source. Pack: none.
- Accounting (Zoho Books, Xero paid; ERPNext open-source): see the
managing-director map. Pack: generic.
- Spreadsheet and script models: in-repo `~scripts/`, taught.
- GRC and policy tools (open-source Eramba, Vanta paid): paid needs the
owner. Pack: none.
- Status pages and uptime (Uptime Kuma open-source): usable. Pack:
`~library/m4/status-uptime.md` (Uptime Kuma and Gatus).

## Ranked gaps and units of work

- OM-1 Security management (rank 1, 8 topics): ISO 27001 style
control list, secrets, endpoints, third-party risk, disaster
recovery tests, backup and restore, penetration-test intake,
sub-processor register. Adds `frameworks/security-controls.md`,
`frameworks/secrets-and-devices.md`,
`playbooks/restore-and-recovery-drill.md`,
`templates/vendor-risk-register.md`.
- OM-2 AI operations depth (rank 2, 6 topics): prompt and model
versioning, regression evals, observability, workflow-tool
settings, SaaS register, error budgets. Adds
`frameworks/prompt-and-eval-ops.md`,
`frameworks/agent-observability.md`, `tools/workflow-n8n.md`.
- OM-3 UAE administration (rank 3, 8 topics): visas and Emirates
ID, insurance, substance and owner filings, purchase approval,
AP and AR, month-end close, freelancer status, facilities. Adds
`playbooks/uae-hr-admin.md`, `playbooks/month-end-close.md`,
`frameworks/procure-to-pay.md`.
- OM-4 Improvement methods (rank 4, 7 topics): lean value streams,
SPC and Six Sigma, root cause, KPI and OKR design, incident review,
problem and knowledge management, service catalogue. Adds
`frameworks/lean-value-stream.md`, `frameworks/spc.md`,
`frameworks/rca.md`, `frameworks/service-management.md`.

## Held in full

Capacity, flow, constraints, quality gates, sign-off sampling, service
levels, SOPs, access, continuity, retention and offboarding need no
unit.

