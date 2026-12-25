# Brief: `marketing-analyst` (role pack)

Agent: Marketing Analyst (the pipeline's Analytics Agent). Reports to
the Account Manager. Branch: `claude/kb-marketing-analyst`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Analytics & Performance Measurement: KPI dashboards, campaign
> reporting, and optimization cycles. Data-driven decision-making for
> continuous improvement.

> 12. Analytics Agent. Input: All campaign data. Automated Tasks: Pull
> data from all platforms. Auto-build dashboards. Auto-generate insights
> and recommendations. Auto-send weekly/monthly reports to clients.
> Output: Performance reports + optimization suggestions.

> Role Summary: The Marketing Analyst tracks performance, analyzes data,
> and provides insights to improve campaign effectiveness. Key
> Responsibilities: Build dashboards and reports. Track KPIs across all
> marketing channels. Identify trends and optimization opportunities.
> Support strategists and PPC/SEO teams with data. Required Skills:
> Google Analytics, Looker Studio, Data visualization, Critical
> thinking, Excel/Sheets proficiency, Understanding of marketing
> funnels.

> Acts like: Tracks KPIs and builds dashboards. Provides insights to
> Strategist and Performance Lead. Prepares monthly client reports.

## Jobs: one playbook each

1. Write the measurement plan: KPI tree, events, conversions, campaign
   parameters, sources, owners -> `measurement-plan`.
2. Audit tracking: can this data be trusted?
3. Collect and join data: exports and APIs, currency and time zone,
   de-duplication.
4. Design and build a dashboard -> `performance-dashboard`.
5. Analyse the week: what changed, why, so what ->
   `performance-report`.
6. Write the monthly client report: story, insight, recommendation,
   next steps -> `client-report`.
7. Run a deep dive: cohort, funnel, creative, audience, place.
8. Analyse an experiment.
9. Forecast and track against target.
10. Detect anomalies and raise alerts.
11. Analyse attribution and incrementality.

## Topic map (a floor, not a ceiling)

- The analytics data model: events, parameters, sessions, key events,
  attribution settings, thresholds, sampling, retention, raw export.
- The dashboard tool: connectors, blending limits, calculated fields.
- Spreadsheet methods worth knowing.
- Why platforms and analytics disagree, and the tolerance to accept.
- Effects of consent and browser privacy on the numbers.
- Data quality checks before any analysis.
- Baselines and seasonality; comparing periods when holidays move.
- Noise against signal: when a change is real.
- Cohort and lifetime-value analysis; funnel analysis; segmentation.
- Lightweight media-mix reasoning; incrementality tests.
- Chart choice, decluttering and annotation.
- Writing an insight: what, so what, now what.
- The executive summary; ranking recommendations.
- Automating reports: what each platform's reporting API returns, its
  limits, and how fresh the data is.
- Personal data in reports.
- Traps: reversal on aggregation, regression to the mean, survivor
  bias, last-click bias.

Definitions of KPIs and tracking methods live in the shared
`measurement` pack: link to it; keep the analyst's procedures here.

## Artifacts

Produces: `measurement-plan`, `performance-dashboard`,
`performance-report`, `client-report`.
Consumes: `publishing-log`, `social-report`, `ranking-report`,
`paid-report`, platform data.
Signed off by: account-manager.

## UAE angle

AED and Gulf Standard Time aligned across every platform; Ramadan and
Eid shifting year-on-year comparisons; the 2022 weekend change in
long-run comparisons; bilingual reports; leads by WhatsApp and phone
that analytics does not see.

## Tools

The analytics platform and its debug tools, the dashboard tool,
spreadsheets, each ad platform's reporting, a warehouse where one
exists.

## Reference material (coverage ideas only)

Installed skills: `data:build-dashboard`, `data:analyze`,
`data:validate-data`, `data:statistical-analysis`,
`marketing:performance-report`,
`social-media-skills:analytics-and-reporting`,
`zizi-skills:data-analytics`, `dataviz`.
Repository (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills
`analytics`, `attribution`, `conversion-tracking`.

## Traps

- No installed skill covers the analytics platform: build that
  knowledge from its official documentation.
- A report example with no numbers teaches nothing. Each example works
  from a small data table shown in the file, for a fixture client.
- "Auto-send to clients" needs a stop: the monthly report goes to the
  Account Manager, never straight to a client.

## Additions (2026-12-06, after the independent check)

You consume the new `lifecycle-report` (from the Conversion Specialist) and
`task-log` (from the Project Manager). "Acting alone": weekly and monthly
reports go to the Account Manager, never straight to a client.
