# Coverage: marketing-analyst against its senior bar

Bar: `docs/assessment/bars/marketing-analyst.md`, 25 bullets, in the
bar's order. Paths are under `skills/marketing-analyst/` (`m-a`) unless
a pack is named. Evals are in `evals/marketing-analyst/`: `scenarios.md`
(S1 to S17, as numbered there) and the new `scenarios-bar.md` (B1 to
B8), `questions-bar.md` (QB1 to QB12), `rubric-bar.md`.
Before = status before this work, from reading the files. After = status
now.

## Measurement foundations and data integrity

1. **Problem framing and opportunity sizing.** Before: Partial
   (deep-dive restated the decision; no sizing). Files:
   `m-a/playbooks/deep-dive.md`, new `m-a/frameworks/opportunity-sizing.md`.
   After: Matches. Evals: B1, QB3, QB4.
2. **Measurement planning and KPI trees.** Before: Matches. Files:
   `m-a/playbooks/measurement-plan.md`, `m-a/templates/measurement-plan.md`,
   `m-a/examples/measurement-plan-sahaab.md`. After: Matches. Evals: S1.
3. **Tracking design and validation.** Before: Partial (audit method,
   no test-order protocol). Files: `m-a/playbooks/tracking-audit.md`
   (new validation protocol), `m-a/frameworks/analytics-data-model.md`,
   measurement pack `server-side-and-dedup.md`. After: Matches. Tool gap:
   no GA4 or tag-manager reader; a person runs the test. Evals: B8, QB10.
4. **Data collection, joining and SQL.** Before: Partial (SQL absent).
   Files: `m-a/playbooks/data-collection.md`,
   `m-a/frameworks/spreadsheet-methods.md`, new
   `m-a/frameworks/sql-and-bigquery.md`. After: Matches (agent writes the
   query; a person or connector runs it). Tool gap: no BigQuery reader.
   Evals: B2, QB1, QB2.
5. **Data quality and database hygiene.** Before: Matches on analytics
   data (14 tests); CRM and list hygiene thin. Files:
   `m-a/frameworks/data-quality-checks.md` (new tests 15 to 18),
   `m-a/checklists/pre-handoff.md`. After: Matches. Evals: B6, QB7.
6. **Email, CRM and deliverability analytics.** Before: Partial (opens
   marked unreliable only). Files: new
   `m-a/frameworks/list-health-and-deliverability.md`,
   `m-a/frameworks/consent-and-privacy.md`. After: Matches. Evals: B3,
   B6, QB5, QB6.

## Attribution, experimentation and forecasting

7. **Revenue-tied attribution and forecasting.** Before: Matches. Files:
   `m-a/playbooks/attribution-incrementality.md`,
   `m-a/playbooks/forecast-and-pacing.md`. After: Matches. Evals: S2, S4.
8. **Experimentation and A/B testing.** Before: Matches. Files:
   `m-a/playbooks/experiment-analysis.md`,
   `m-a/frameworks/creative-test-reading.md`. After: Matches. Evals: S5,
   S12.
9. **Incrementality and lift testing.** Before: Matches. Files:
   `m-a/frameworks/media-mix-incrementality.md`. After: Matches. Evals:
   S15.
10. **Marketing mix modelling readiness.** Before: Matches. Files:
    `m-a/frameworks/media-mix-incrementality.md`. After: Matches. Evals:
    S17.
11. **Statistical rigour and analysis traps.** Before: Matches
    (exceeds). Files: `m-a/frameworks/analysis-traps.md`,
    `m-a/frameworks/signal-vs-noise.md`. After: Matches. Evals: S2.
12. **Baselines, seasonality and calendar.** Before: Matches. Files:
    `m-a/frameworks/baselines-seasonality.md`, `m-a/uae.md`. After:
    Matches. Evals: S10.
13. **Anomaly detection and pacing.** Before: Matches. Files:
    `m-a/playbooks/anomaly-alerts.md`,
    `m-a/playbooks/forecast-and-pacing.md`. After: Matches. Evals: S8.

## Business economics and insight

14. **Unit economics.** Before: Matches. Files: measurement pack
    `unit-economics.md`, `m-a/frameworks/cohort-ltv-funnel.md`. After:
    Matches. Evals: S4.
15. **Retention and conversion analytics.** Before: Matches. Files:
    `m-a/frameworks/cohort-ltv-funnel.md`. After: Matches. Evals: S6.
16. **Channel and creative deep dives.** Before: Matches. Files:
    `m-a/playbooks/deep-dive.md`,
    `m-a/frameworks/creative-test-reading.md`. After: Matches. Evals: S12.
17. **Economic leading metrics.** Before: Partial (early repeat only;
    no list per business type). Files: `m-a/frameworks/cohort-ltv-funnel.md`
    (new section). After: Matches. Evals: QB11.
18. **Offline, WhatsApp and phone leads.** Before: Matches. Files:
    `m-a/uae.md`, `m-a/playbooks/measurement-plan.md`. After: Matches.
    Evals: S11, B8.
19. **AI search, offline media, social listening.** Before: Partial
    (shared packs not routed). Files: `m-a/SKILL.md` now links
    `ai-search` and `uae-media-buying` (`npm run gen` routes them),
    social-listening already held. After: Matches. Evals: B7.

## Reporting, influence and governance

20. **Dashboards and self-serve reporting.** Before: Matches (Looker
    Studio and Sheets only). Files: `m-a/frameworks/dashboard-tool.md`
    (new Tableau and QuickSight section),
    `m-a/playbooks/dashboard-build.md`. After: Matches. Evals: S3, QB12.
21. **Reporting cadence and automation.** Before: Matches. Files:
    `m-a/playbooks/report-automation.md`,
    `m-a/playbooks/weekly-analysis.md`. After: Matches. Evals: S2.
22. **Executive storytelling.** Before: Matches. Files:
    `m-a/frameworks/insight-writing.md`, `m-a/templates/client-report.md`.
    After: Matches. Evals: S4.
23. **Stakeholder challenge and roadmap influence.** Before: Route
    (method present, persuasion untested). Files: new
    `m-a/frameworks/stakeholder-challenge.md`,
    `m-a/checklists/review-recommendation.md`. After: Route: the Account
    Manager holds the room; the agent prepares the evidence and wording
    and cannot attend. Evals: B5, QB9.
24. **Data ethics, consent and privacy.** Before: Matches. Files:
    `m-a/frameworks/personal-data-reports.md`,
    `m-a/frameworks/consent-and-privacy.md`. After: Matches. Evals: S9.
25. **Mentorship and analytics governance.** Before: Missing. Files: new
    `m-a/checklists/review-and-coaching.md`. After: Route: a person owns
    the team; the agent reviews work, writes coaching notes and keeps the
    standards. Evals: B4.

## Counts

- Before: Matches 17, Partial 6, Missing 1, Route 1 (bullet 5 counted as
  Matches, tested only on the 14-test battery).
- After: Matches 23, Route 2, Partial 0, Missing 0.
- Open for outside blockers: a GA4, Search Console and BigQuery reader
  (code gap, `packages/connect-google`); a person to run queries and
  tests; a person to coach in the room.

## Not read

Postmaster Tools help page (404 on 2026-12-10); Apple's current Mail
privacy page for MPP specifics (existing S132 kept); BigQuery wildcard
table and `_TABLE_SUFFIX` pages (statement kept `[unverified]`).
