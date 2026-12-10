# Rating: marketing-analyst against its senior bar

Bar: `docs/assessment/bars/marketing-analyst.md` (25 capabilities).
Paths are under `skills/`; `m-a` means `skills/marketing-analyst`.

## How to read this

- **Exceeds**: the pack goes beyond the senior bar, with method, worked
  numbers and a test result.
- **Matches**: the pack teaches it with steps and a worked example.
  Only four behaviours have blind results (weekly analysis 3/3;
  mix-shift bridge 3/3; mix model declined with conditions 3/3; senior
  probe). Elsewhere "Matches" rests on the pack text and an eval
  scenario in `evals/marketing-analyst/scenarios.md`, not a blind run.
- **Partial**: part is taught, part is missing or cannot be done.
- **Missing**: no file teaches it. **Untested**: taught, but the
  behaviour itself has not been seen to work. **Route**: needs a
  person in the room.
- Tool limits: no GA4, Search Console or Google Ads reader exists in
  `packages/connect-google` (Places, YouTube, PageSpeed only). The agent
  cannot run SQL. Pre-handoff data-quality checks could not be run in
  tests. `ai-search`, `uae-media-buying` and `social-listening` exist
  but `agents/marketing-analyst/agent.md` does not route them.
- No track record, relationships or accountability: the app covers this
  with a person. The Account Manager signs off every report; the
  Managing Director reviews the monthly client report; a person
  releases anything leaving the client's own users (`m-a/SKILL.md`,
  "Acting alone").

## Measurement Foundations & Data Integrity

### Structured problem framing & opportunity sizing
- Rating: Partial
- Evidence: `m-a/playbooks/deep-dive.md`, `m-a/frameworks/insight-writing.md`
- Why: restates the question as a decision, writes hypotheses first and
  ranks by AED impact; no top-down sizing of a prize or market.

### Measurement planning & KPI trees
- Rating: Matches
- Evidence: `m-a/playbooks/measurement-plan.md`,
  `m-a/templates/measurement-plan.md`,
  `m-a/examples/measurement-plan-sahaab.md`, `measurement/SKILL.md`
- Why: decision list, KPI map with basis, owners and build list;
  scenario 1 covers it; guardrails sit in the test files, not the plan.

### Tracking design & validation
- Rating: Partial
- Evidence: `m-a/playbooks/tracking-audit.md`,
  `m-a/frameworks/analytics-data-model.md`,
  `measurement/server-side-and-dedup.md`, `measurement/event-taxonomy.md`
- Why: design and audit method are strong, but no GA4 reader exists, so
  firing is judged from exports; tag changes go to a person to release.

### Data collection, joining & SQL fluency
- Rating: Partial
- Evidence: `m-a/playbooks/data-collection.md`,
  `m-a/frameworks/spreadsheet-methods.md`, `m-a/tools.md`
- Why: grain, GST, AED, dedupe and reconcile are taught; SQL appears in
  no file and the agent cannot run it; BigQuery is only named.

### Data quality & database hygiene
- Rating: Untested
- Evidence: `m-a/frameworks/data-quality-checks.md`,
  `measurement/data-quality-checklist.md`, `m-a/checklists/pre-handoff.md`
- Why: a 14-test battery with pass rules is in the pack, but the
  pre-handoff checks could not be run in tests; CRM list hygiene is thin.

### Email, CRM & deliverability analytics
- Rating: Partial
- Evidence: `m-a/frameworks/consent-and-privacy.md` (Apple Mail opens),
  `platform-specs/email.md` (format limits only)
- Why: opens are marked unreliable, but no file teaches reading bounces,
  complaints, list health or inbox placement as an analyst.

## Attribution, Experimentation & Forecasting

### Revenue-tied attribution & forecasting
- Rating: Matches
- Evidence: `m-a/playbooks/attribution-incrementality.md`,
  `m-a/playbooks/forecast-and-pacing.md`,
  `m-a/frameworks/platform-vs-analytics.md`, `measurement/attribution.md`
- Why: overlap ratio, CRM sources, incremental CPA, range forecasts
  capped by capacity with worked figures; data arrives by export, no
  live Search Console or GA4 read.

### Experimentation & A/B testing
- Rating: Matches
- Evidence: `m-a/playbooks/experiment-analysis.md`,
  `measurement/test-statistics.md`, `m-a/frameworks/creative-test-reading.md`
- Why: sample-ratio check with worked chi-square, stopping rule,
  guardrails and AED range; scenarios 5 and 12 exercise it.

### Incrementality & lift testing
- Rating: Matches
- Evidence: `m-a/frameworks/media-mix-incrementality.md`,
  `measurement/incrementality.md`, `m-a/examples/effectiveness-case-daleel.md`
- Why: evidence ladder, holdout design and a worked incremental ROAS
  (2.1 against 10.4); UAE geo limits stated; scenario 15 covers it.

### Marketing mix modelling readiness
- Rating: Matches
- Evidence: `m-a/frameworks/media-mix-incrementality.md`,
  `m-a/frameworks/brand-measurement.md`
- Why: blind test 3/3 declined the model with conditions and proposed
  lightweight mix reasoning (scenario 17); no fitted model is run.

### Statistical rigour & analysis traps
- Rating: Exceeds
- Evidence: `m-a/frameworks/analysis-traps.md`,
  `m-a/frameworks/signal-vs-noise.md`, `measurement/test-statistics.md`
- Why: detect-and-fix recipes for reversal, regression to the mean and
  survivorship; blind test 3/3 on the mix-shift bridge.

### Baselines, seasonality & calendar alignment
- Rating: Matches
- Evidence: `m-a/frameworks/baselines-seasonality.md`, `m-a/uae.md`,
  `uae-market/calendar-moving.md`
- Why: event-aligned Ramadan and Eid comparisons, 2022 weekend break;
  weekly analysis blind 3/3; scenario 10 is the Ramadan case.

### Anomaly detection & pacing
- Rating: Matches
- Evidence: `m-a/playbooks/anomaly-alerts.md`,
  `m-a/playbooks/forecast-and-pacing.md`
- Why: triage steps and straight-line against seasonal pacing with
  worked figures; scenario 8 exists, no blind run.

## Business Economics & Insight

### Unit economics (CAC, LTV, payback, contribution)
- Rating: Matches
- Evidence: `measurement/unit-economics.md`,
  `ecommerce/unit-economics.md`, `m-a/frameworks/cohort-ltv-funnel.md`
- Why: contribution-only rule, allowable CPA and LTV worked on fictional
  clients; payback is defined but thinly worked.

### Retention & conversion analytics
- Rating: Matches
- Evidence: `m-a/frameworks/cohort-ltv-funnel.md`,
  `measurement/kpi-cost-revenue-retention.md`,
  `measurement/kpi-reach-engagement.md`, `ecommerce/retention.md`
- Why: cohort tables, funnel leaks, device and language splits, watch
  time and a discount-cohort example; not blind tested.

### Channel & creative deep dives
- Rating: Matches
- Evidence: `m-a/playbooks/deep-dive.md`,
  `m-a/frameworks/creative-test-reading.md`
- Why: hypotheses first, minimum cut sizes, creative winner rules;
  scenario 12 covers a cover test.

### Economic leading metrics over vanity metrics
- Rating: Matches
- Evidence: `measurement/funnel-metrics.md`,
  `m-a/frameworks/cohort-ltv-funnel.md`,
  `m-a/playbooks/monthly-client-report.md`
- Why: early 60 to 90 day repeat as a leading indicator and an outcome
  first rule; no standing list of leading metrics per business type.

### Offline, WhatsApp & phone lead capture
- Rating: Matches
- Evidence: `m-a/uae.md`, `m-a/playbooks/measurement-plan.md`,
  `m-a/playbooks/attribution-incrementality.md`
- Why: 30 percent offline rule, call tracking, click-to-chat codes and
  matched-sample undercount; scenario 11 is the WhatsApp case.

### AI search, offline media & social listening measurement
- Rating: Partial
- Evidence: `ai-search/measurement.md`, `uae-media-buying/measurement.md`,
  `social-listening/SKILL.md`; routed: `measurement/utm-convention.md`
- Why: pack exists, not routed: the three shared packs are not in
  `agent.md`; only AI-referral UTM notes reach the agent.

## Reporting, Influence & Governance

### Dashboards & self-serve reporting
- Rating: Matches
- Evidence: `m-a/playbooks/dashboard-build.md`,
  `m-a/frameworks/dashboard-tool.md`, `m-a/examples/dashboard-tharwa.md`
- Why: page map, metric dictionary, Arabic labels, phone view; Looker
  Studio and Sheets only, Tableau and QuickSight are not taught.

### Reporting cadence & automation
- Rating: Matches
- Evidence: `m-a/playbooks/report-automation.md`,
  `m-a/playbooks/weekly-analysis.md`,
  `m-a/playbooks/monthly-client-report.md`,
  `measurement/reporting-cadence.md`
- Why: weekly analysis blind 3/3; schedules, provisional days and
  credential risk covered; the agent cannot run the schedule itself.

### Executive storytelling
- Rating: Matches
- Evidence: `m-a/frameworks/insight-writing.md`,
  `m-a/templates/client-report.md`, `m-a/examples/client-report-daleel.md`
- Why: what, why, so what, now what, five-line summary and ranked
  actions; scenario 4 exists; no blind result for a leadership deck.

### Stakeholder challenge & roadmap influence
- Rating: Untested
- Evidence: `m-a/SKILL.md` (Escalate), `m-a/frameworks/analysis-traps.md`,
  `m-a/checklists/review-recommendation.md`
- Why: senior probe "doubled" Matches on method, Untested on persuasion.
  Route: a person (Account Manager) holds the room; the pack tells the
  agent to escalate a contradicting result before it enters a report.

### Data ethics, consent & privacy in reporting
- Rating: Matches
- Evidence: `m-a/frameworks/personal-data-reports.md`,
  `m-a/frameworks/consent-and-privacy.md`,
  `compliance/data-protection.md`, `compliance/cookies-and-tracking.md`
- Why: aggregate-only rule, small-cell grouping, modelled-data labels,
  scenario 9; makes no compliance claim, status deferred to compliance.

### Mentorship & analytics governance
- Rating: Missing
- Evidence: none (`m-a/checklists/report-review.md` reviews a report, not
  a person's craft)
- Why: nothing teaches coaching juniors or running living metric
  definitions. Route: the app has no junior; a person owns the team.

## Counts

- Exceeds 1, Matches 16, Partial 5, Missing 1, Untested 2, Route 0
  (Route is named inside the stakeholder and mentorship blocks).

## Gaps to close

- Structured problem framing & opportunity sizing (Partial): add a
  sizing step to `skills/marketing-analyst/playbooks/deep-dive.md`.
- Tracking design & validation (Partial): a GA4 reader (tool, in
  `packages/connect-google`) plus a validation step in
  `skills/marketing-analyst/playbooks/tracking-audit.md`.
- Data collection, joining & SQL fluency (Partial): a SQL and BigQuery
  methods file in `skills/marketing-analyst/frameworks/`, and a tool.
- Email, CRM & deliverability analytics (Partial): a list-health and
  deliverability reading file in `skills/marketing-analyst/frameworks/`.
- AI search, offline media & social listening measurement (Partial):
  route `ai-search`, `uae-media-buying`, `social-listening` in
  `agents/marketing-analyst/agent.md` (source: its role file).
- Mentorship & analytics governance (Missing): a review-and-coaching
  checklist in `skills/marketing-analyst/checklists/`.
- Data quality & database hygiene (Untested): run the pre-handoff checks
  in a test; add CRM list hygiene to `m-a/frameworks/data-quality-checks.md`.
- Stakeholder challenge & roadmap influence (Untested): a persuasion
  scenario in `evals/marketing-analyst/scenarios.md`.
