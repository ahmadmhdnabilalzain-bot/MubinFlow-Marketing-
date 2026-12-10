## Operations Manager rated against the senior bar

Pack: skills/operations-manager (shared: compliance, document-shapes,
ecommerce, measurement, platform-specs, uae-market). Blind tests used:
S1 ops review from a log 3/3; S8 push back on removing medical and QA
gates 3/3; S13 cost per approved piece 3/3; senior probe (resignation,
admin on personal email, MD says fix quietly) strong.
Note: website, conversion and email services are unavailable in
org/services.json, so web gates are held but not exercised live.

### Operating Performance & Flow
- **Agency P&L and margin ownership** - Partial - evidence:
  skills/operations-manager/playbooks/cost-control.md,
  skills/operations-manager/playbooks/confirm-resources.md; per-client
  margin line exists, but no agency-level P&L, realisation or forecast.
- **Flow metrics & log-based diagnosis** - Matches - evidence:
  skills/operations-manager/frameworks/flow-metrics.md,
  skills/operations-manager/examples/ops-review-rimal.md; S1 3/3.
- **Bottleneck & constraint management** - Matches - evidence:
  skills/operations-manager/playbooks/bottleneck.md,
  skills/operations-manager/frameworks/theory-of-constraints.md,
  skills/operations-manager/examples/bottleneck-tharwa.md; worked case.
- **Capacity & utilisation planning** - Matches - evidence:
  skills/operations-manager/playbooks/capacity-planning.md,
  skills/operations-manager/frameworks/utilisation-queues.md,
  skills/operations-manager/examples/resource-confirmation-sahaab.md;
  80 per cent knee and new-client test shown in a worked example.
- **Operating cadence & continuous improvement** - Matches - evidence:
  skills/operations-manager/playbooks/ops-review.md,
  skills/operations-manager/frameworks/continuous-improvement.md; S1.
- **Scope control & change orders** - Partial - evidence:
  skills/operations-manager/playbooks/cost-control.md (scope creep line);
  no method to price scope creep or run a change order from hours.

### Quality, Process & Delivery Governance
- **SOP system & named backups** - Matches - evidence:
  skills/operations-manager/playbooks/sop-writing.md,
  skills/operations-manager/examples/sop-daleel.md; finished SOP shown.
- **Quality gates & error root cause** - Matches - evidence:
  skills/operations-manager/playbooks/quality-system.md; S8 3/3.
- **Plan and project sign-off** - Matches - evidence:
  skills/operations-manager/checklists/signoff-project-plan.md,
  skills/operations-manager/playbooks/sign-off-gates.md; S8 supports.
- **Web build and release gates** - Untested - evidence:
  skills/operations-manager/checklists/signoff-landing-page.md,
  skills/operations-manager/checklists/signoff-qa-report.md; checklists
  exist, nothing measured them; website service is unavailable.
- **Client SLAs & escalation design** - Partial - evidence:
  skills/operations-manager/checklists/signoff-project-plan.md; only a
  two-day approval service level; no SLA, triage or breach reporting.
- **Client onboarding & lifecycle operations** - Partial - evidence:
  skills/operations-manager/playbooks/confirm-resources.md; resourcing
  and access covered; no client exit or offboarding handback method.
- **Client assurance & data protection operations** - Matches -
  evidence: skills/operations-manager/frameworks/client-assurance.md,
  skills/operations-manager/examples/questionnaire-tharwa.md,
  skills/operations-manager/uae.md; worked questionnaire shown.

### Tools, Access, Automation & Resilience
- **Tool stack selection & renewals** - Matches - evidence:
  skills/operations-manager/playbooks/tool-governance.md,
  skills/operations-manager/frameworks/tool-selection.md; 60-day renewal
  steps and inventory fields, tool seats in the Rimal review.
- **Access governance & joiner-leaver control** - Matches - evidence:
  skills/operations-manager/frameworks/access-management.md,
  skills/operations-manager/checklists/access-review.md; senior probe
  strong (incident record, inventory, credential rotation).
- **Automation guardrails & safe stops** - Exceeds - evidence:
  skills/operations-manager/frameworks/auto-adjust-ladder.md,
  skills/operations-manager/playbooks/automation-management.md; release
  levels and standing releases go past a human manager's norm.
- **AI-agent operations** - Exceeds - evidence:
  skills/operations-manager/frameworks/ai-agent-operations.md,
  skills/operations-manager/playbooks/cost-per-piece-and-messages.md;
  run log, caps, audit trail; S13 3/3.
- **Ad account & platform risk** - Untested - evidence:
  skills/operations-manager/frameworks/ad-account-risk.md; Meta and
  Google paths and appeal steps are written, never measured.
- **Incident response & business continuity** - Matches - evidence:
  skills/operations-manager/playbooks/incident-response.md,
  skills/operations-manager/frameworks/business-continuity.md; senior
  probe strong (refused secrecy, incident record).

### People, Vendors, Finance & UAE Administration
- **Hiring, onboarding & people administration** - Partial - evidence:
  skills/operations-manager/playbooks/hiring-onboarding.md; hire test and
  onboarding plan; recruiting, visas and labour terms handed away, no
  WPS, gratuity or probation method.
- **Team leadership & performance management** - Missing - evidence:
  none; nothing on objectives, coaching or underperformance for the
  project manager and web developer it manages.
- **Freelancer & vendor management** - Matches - evidence:
  skills/operations-manager/playbooks/vendors-freelancers.md,
  skills/operations-manager/uae.md,
  skills/operations-manager/examples/resource-confirmation-sahaab.md.
- **Cost control & unit economics** - Matches - evidence:
  skills/operations-manager/playbooks/cost-control.md,
  skills/operations-manager/playbooks/cost-per-piece-and-messages.md;
  S13 3/3.
- **UAE finance & corporate administration** - Partial - evidence:
  skills/operations-manager/uae.md (VAT invoices, corporate tax, IBAN);
  no trade licence renewal, bank, accountant or filing calendar.
- **Leadership and client reviews in the room** - Route - evidence:
  skills/operations-manager/SKILL.md (hand client matters to account
  manager, escalate to Managing Director); S8 shows data-led pushback.
  Pack names the human route; no meeting method for a presenter.

## Gaps to close
- Agency P&L and margin ownership -> add to
  skills/operations-manager/frameworks/agency-financials.md
- Scope control & change orders -> add to
  skills/operations-manager/playbooks/scope-and-change-orders.md
- Client SLAs & escalation design -> add to
  skills/operations-manager/playbooks/client-service-levels.md
- Client onboarding & lifecycle operations -> add to
  skills/operations-manager/playbooks/client-offboarding.md
- Hiring, onboarding & people administration -> add to
  skills/operations-manager/playbooks/hiring-onboarding.md (WPS etc.);
  pointer here, owner pack skills/uae-market for labour law dates
- Team leadership & performance management -> add to
  skills/operations-manager/playbooks/team-leadership.md
- UAE finance & corporate administration -> add to
  skills/operations-manager/frameworks/corporate-admin-calendar.md

### Counts
Exceeds 2 / Matches 13 / Partial 6
Missing 1 / Untested 2 / Route 1
Total bullets 25 (Operating 6, Quality 7, Tools 6, People 6)
Untested: web build gates, ad account risk
