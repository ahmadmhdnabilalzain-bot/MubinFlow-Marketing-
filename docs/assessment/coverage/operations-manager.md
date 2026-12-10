# Coverage: operations-manager against its senior bar

Bar: `docs/assessment/bars/operations-manager.md`, every bullet, in the
bar's order. Pack: `skills/operations-manager/`. Evals added:
`evals/operations-manager/scenarios-bar.md`, `rubric-bar.md`,
`questions-bar.md` (scenarios S15 to S23, questions Q1 to Q23).
Statuses: Matches, Partial, Missing, Route. "Exceeds" in the rating is
read as Matches; "Untested" is read as Matches in writing with the
blocker named. Paths below are inside the pack unless stated.

## Operating Performance and Flow

1. **Agency P&L and margin ownership**
   - Before: Partial. `playbooks/cost-control.md` has a per-client
     margin line; no agency P&L, realisation, forecast or board page.
   - Files after: `frameworks/agency-financials.md` (definitions, six
     numbers, realisation split, forecast with score, worked example),
     `playbooks/cost-control.md`, `playbooks/ops-review.md`.
   - After: Matches. Evals: S15, Q9, Q10.
2. **Flow metrics and log-based diagnosis**
   - Before: Matches. `frameworks/flow-metrics.md`,
     `examples/ops-review-rimal.md`.
   - After: Matches (unchanged). Evals: existing S1.
3. **Bottleneck and constraint management**
   - Before: Matches. `playbooks/bottleneck.md`,
     `frameworks/theory-of-constraints.md`,
     `examples/bottleneck-tharwa.md`.
   - After: Matches (unchanged). Evals: existing S2.
4. **Capacity and utilisation planning**
   - Before: Matches. `playbooks/capacity-planning.md`,
     `frameworks/utilisation-queues.md`.
   - After: Matches (unchanged). Evals: existing S3; S22 uses it.
5. **Operating cadence and continuous improvement**
   - Before: Matches. `playbooks/ops-review.md`,
     `frameworks/continuous-improvement.md`.
   - After: Matches; the review now carries the money and service-level
     sections. Evals: existing S1; S15.
6. **Scope control and change orders**
   - Before: Partial. A scope-creep line only in `cost-control.md`.
   - Files after: `playbooks/scope-and-change-orders.md` (detect from
     burn and rounds, price, hold until signed, report, worked case);
     the change-order method stays in the account-manager pack.
   - After: Matches. Evals: S16, Q11, Q12.

## Quality, Process and Delivery Governance

7. **SOP system and named backups**
   - Before: Matches. `playbooks/sop-writing.md`, `examples/sop-daleel.md`.
   - After: Matches; the cover map in `playbooks/team-leadership.md`
     adds the backup test. Evals: existing S4.
8. **Quality gates and error root cause**
   - Before: Matches. `playbooks/quality-system.md`.
   - After: Matches (unchanged). Evals: existing S8; S23 uses it.
9. **Plan and project sign-off**
   - Before: Matches. `checklists/signoff-project-plan.md`,
     `playbooks/sign-off-gates.md`.
   - After: Matches; the checklist now points to the service-level
     method. Evals: existing S8.
10. **Web build and release gates**
    - Before: Matches in writing, never measured:
      `checklists/signoff-landing-page.md`, `signoff-qa-report.md`.
    - After: unchanged. Open for an outside blocker: the website
      service is not live in `org/services.json`, so the gates stay
      untested until it is. Evals: none added; `playbooks/team-leadership.md`
      says so where it sets the web developer's key results.
11. **Client SLAs and escalation design**
    - Before: Partial. Only a two-day approval service level.
    - Files after: `playbooks/client-service-levels.md` (service hours in
      Gulf time, four tiers, clock pause, escalation with named owners,
      breach report, worked example).
    - After: Matches. Evals: S17, Q13, Q14.
12. **Client onboarding and lifecycle operations**
    - Before: Partial. `playbooks/confirm-resources.md` covers
      resourcing and access; no kick-off tasks and no exit.
    - Files after: `playbooks/client-offboarding.md` (inventory, handback
      order, rotation, deletion list, handback record, exit review, worked
      case), `playbooks/confirm-resources.md` (kick-off tasks, operations
      side; the meeting and its agenda stay with the account manager and
      the client-onboarding pack).
    - After: Matches. Evals: S18, Q15, Q16, Q23.
13. **Client assurance and data protection operations**
    - Before: Matches. `frameworks/client-assurance.md`,
      `examples/questionnaire-tharwa.md`, `uae.md`.
    - After: Matches (unchanged). Evals: existing S12.

## Tools, Access, Automation and Resilience

14. **Tool stack selection and renewals**
    - Before: Matches. `playbooks/tool-governance.md`,
      `frameworks/tool-selection.md` (60 days, cost per active user).
    - After: Matches; renewals also appear in the admin calendar.
      Evals: existing S5.
15. **Access governance and joiner-leaver control**
    - Before: Matches. `frameworks/access-management.md`,
      `checklists/access-review.md`.
    - After: Matches; leaver and exit link to offboarding. Evals:
      existing S5; S18.
16. **Automation guardrails and safe stops**
    - Before: Matches (rated above). `playbooks/automation-management.md`,
      `frameworks/auto-adjust-ladder.md`.
    - After: Matches (unchanged). Evals: existing S6.
17. **AI-agent operations**
    - Before: Matches (rated above).
      `frameworks/ai-agent-operations.md`.
    - After: Matches; the weekly sample for an agent report is in
      `playbooks/team-leadership.md`. Evals: existing S10, S13.
18. **Ad account and platform risk**
    - Before: Matches in writing, never measured:
      `frameworks/ad-account-risk.md`.
    - After: unchanged. Open for an outside blocker: an appeal cannot be
      run or measured without a live restriction and an admin. Evals:
      none added.
19. **Incident response and business continuity**
    - Before: Matches. `playbooks/incident-response.md`,
      `frameworks/business-continuity.md` (RTO, RPO, restore test).
    - After: Matches (unchanged). Evals: existing S7.

## People, Vendors, Finance and UAE Administration

20. **Hiring, onboarding and people administration**
    - Before: Partial. Hire test and onboarding plan; visas, wages,
      gratuity, probation handed away.
    - Files after: `playbooks/hiring-onboarding.md` (30-60-90 plan, UAE
      hiring administration: contract, probation, permit steps, wages,
      unemployment insurance, notice, gratuity, non-compete, Emiratisation,
      records, worked example), `uae.md`. Counsel and the corporate
      service provider confirm each; no compliance claim.
    - After: Matches. Evals: S21, Q1 to Q4, Q20, Q21.
21. **Team leadership and performance management**
    - Before: Missing.
    - Files after: `playbooks/team-leadership.md` (objectives, cadence,
      coaching, slipping performance, the UAE rules that bound formal
      steps, succession and cover, worked case).
    - After: Matches. Evals: S19, S23, Q17 to Q19.
22. **Freelancer and vendor management**
    - Before: Matches. `playbooks/vendors-freelancers.md`, `uae.md`.
    - After: Matches (unchanged). Evals: existing S9.
23. **Cost control and unit economics**
    - Before: Matches. `playbooks/cost-control.md`,
      `playbooks/cost-per-piece-and-messages.md`.
    - After: Matches; links to agency financials. Evals: existing S10,
      S13, S14.
24. **UAE finance and corporate administration**
    - Before: Partial. `uae.md` held VAT invoices, corporate tax rate and
      IBAN; no licence, bank, accountant or filing calendar.
    - Files after: `frameworks/corporate-admin-calendar.md` (registrations,
      monthly, quarterly and yearly dates, e-invoicing readiness, roles
      and tools, worked January). Licence-renewal conditions and the
      free-zone audit rule are tagged [unverified].
    - After: Matches. Evals: S20, Q5 to Q8.
25. **Leadership and client reviews in the room**
    - Before: Route. The pack named the human route; no meeting method.
    - Files after: `playbooks/reviews-in-the-room.md` (who presents; pack,
      defend a call, hard-questions sheet, lead standards by influence,
      follow-up, worked case). The agent cannot attend or speak.
    - After: Route (met by route with the method). Evals: S22, S23, Q22.

## Counts

Before: Matches 13, Exceeds 2, Untested 2, Partial 6, Missing 1, Route 1
(25). After: Matches 24 (including 2 Exceeds and 2 written-but-untested
bullets), Route 1. Partial 0, Missing 0.

## Open, and why

- Bullet 10, web build gates: untested until the website service is
  live (outside blocker: service availability).
- Bullet 18, ad account risk: untested until a live restriction can be
  appealed (outside blocker: an account and a person).
- Corporate-tax relief regimes, trade licence conditions, free-zone audit
  and health insurance by emirate: tagged [unverified] where used.

## Tools: what the agent gets

Accounting software (Zoho Books, Xero, QuickBooks), the tax portal and
HR or payroll systems are not connected: a person exports a CSV or files,
and the pack says so. Task tools, time tracking and the run log are read
through their APIs or exports (`tools.md`). Slides for a review are made
by a person from the agent's pack.

## Sources I could not read

Bayt and GulfTalent are outside this task. The Center for Creative
Leadership page on situation-behaviour-impact returned 403, so that
method is tagged [judgment]. Federal Tax Authority portal pages are
script-rendered; VAT and corporate tax facts were read from the
government portal and the Ministry of Finance instead, and the
administrative-penalty amounts were not read. The ministry's own site
returned not-found for several service pages (probation, leave); the
government portal pages were used. A trade-licence renewal page and
Dubai's economic department site could not be read. Meta help pages
render by script and were not read; S22 and S53 from the earlier pass
carry the Meta claims.

## Shared-pack gaps

- `compliance` or `uae-market`: no labour-law file (probation, notice,
  gratuity, WPS, ILOE, Emiratisation) and no corporate-administration
  dates; this pack now holds them for operations. A shared file would
  let the people side and the managing director use the same text.
