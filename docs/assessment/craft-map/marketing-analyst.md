# Craft map: marketing-analyst

Unit M2 (4gt, 4gw). Packs read: `marketing-analyst`, `ai-search`, `compliance`,
`document-shapes`, `ecommerce`, `google-data`, `measurement`, `platform-specs`,
`scrapecreators`, `social-listening`, `uae-market`, `uae-media-buying`.

Topics: 75. Held: 53. Thin: 18. Missing: 4.

## Sources the map is built from

Google Analytics certification (GAIQ) and GA4 documentation tables of contents;
Looker Studio and BigQuery documentation; Meta Marketing API and Google Ads API
documentation; IAB and MRC measurement guidelines; Kohavi Trustworthy Online
Controlled Experiments; Fader and Hardie customer base analysis; Gelman and Hill
regression; Meridian and Robyn MMM documentation; Binet and Field The Long and
the Short of It; Sharp How Brands Grow; Wharton and CXL analytics course
syllabi; Cannes Lions and Effie data criteria; senior marketing analytics and
measurement job descriptions.

## How to read the marks

- Held: the pack teaches it, in the file named.
- Thin: touched, but a method, table or decision rule is missing; what is
missing is stated.
- Missing: no file teaches it.

## The tree

### Foundations

**Measurement**

- Measurement plans and KPI trees: **held**.
  `marketing-analyst/playbooks/measurement-plan.md`
- Event taxonomy and naming conventions: **held**.
  `measurement/event-taxonomy.md`, `measurement/naming-conventions.md`
- UTM and campaign tagging: **held**. `measurement/utm-convention.md`
- Tracking audits: **held**. `marketing-analyst/playbooks/tracking-audit.md`
- Server-side tracking and deduplication: **held**.
  `measurement/server-side-and-dedup.md`
- Consent, privacy and personal-data reporting: **held**.
  `marketing-analyst/frameworks/consent-and-privacy.md`
- GA4 data model (events, parameters, sessions): **held**.
  `marketing-analyst/frameworks/analytics-data-model.md`
- Tag management (GTM): **thin**. `measurement/tracking-stack.md`; no GTM
  container, trigger, variable and debugging reference
- Offline conversion import and CRM joins: **held**.
  `measurement/offline-events-to-ga4.md`
- Data quality checks and cleaning: **held**.
  `marketing-analyst/frameworks/data-quality-checks.md`,
  `data-cleaning-decisions.md`
### Data

**Data work**

- SQL and BigQuery: **held**. `marketing-analyst/frameworks/sql-and-bigquery.md`
- Spreadsheet methods: **held**.
  `marketing-analyst/frameworks/spreadsheet-methods.md`
- Python and R for analysis: **missing**. Only a JavaScript check script; no
  pandas, statsmodels or R method
- Platform reporting APIs: **held**.
  `marketing-analyst/frameworks/reporting-apis.md`
- Data collection and joining: **held**.
  `marketing-analyst/playbooks/data-collection.md`
- Data warehouse and pipelines (ETL): **thin**.
`marketing-analyst/frameworks/sql-and-bigquery.md`; no pipeline, scheduling and
  dbt-style modelling method
- Reconciling platform and analytics numbers: **held**.
  `marketing-analyst/frameworks/platform-vs-analytics.md`,
  `measurement/reconciling-reports.md`
- LLM-assisted analysis: **held**.
  `marketing-analyst/frameworks/llm-assisted-analysis.md`
- Report automation: **held**.
  `marketing-analyst/playbooks/report-automation.md`
### Reporting

**Reporting**

- Dashboards and Looker Studio: **held**.
`marketing-analyst/playbooks/dashboard-build.md`, `frameworks/dashboard-tool.md`
- Chart choice and visual design: **held**.
  `marketing-analyst/frameworks/chart-choice.md`
- Weekly analysis: **held**. `marketing-analyst/playbooks/weekly-analysis.md`
- Monthly client report: **held**.
  `marketing-analyst/playbooks/monthly-client-report.md`
- Insight writing and recommendation: **held**.
  `marketing-analyst/frameworks/insight-writing.md`
- Executive and stakeholder challenge: **held**.
  `marketing-analyst/frameworks/stakeholder-challenge.md`
- Report completeness checks: **held**.
  `marketing-analyst/frameworks/report-completeness.md`
- Anomaly alerts and incident notes: **held**.
  `marketing-analyst/playbooks/anomaly-alerts.md`,
  `frameworks/incident-note-format.md`
- Learning logs and knowledge base: **held**.
  `marketing-analyst/playbooks/monthly-learning-log.md`
- Arabic and bilingual summaries: **thin**.
`marketing-analyst/examples/arabic-summary-wajeeh.md` is one example; no Arabic
  reporting rules (numerals, chart direction)
### Analysis

**Statistics**

- Descriptive statistics and distributions: **thin**.
  `marketing-analyst/frameworks/analysis-traps.md`; no distributions, outliers,
  medians and skew method
- Confidence intervals and significance: **held**. `measurement/intervals.md`,
  `measurement/test-statistics.md`
- Sample size and power: **held**. `measurement/test-statistics.md`,
  `measurement/small-sample-decisions.md`
- Regression and modelling basics: **thin**.
  `marketing-analyst/frameworks/mix-model-spec.md`; regression itself is not
  taught
- Bayesian methods and priors: **thin**. `measurement/test-statistics.md`;
  priors, credible intervals and decision loss not worked
- Multiple comparisons and peeking: **thin**.
  `marketing-analyst/frameworks/analysis-traps.md`; no correction method
- Simpson's paradox and analysis traps: **held**.
  `marketing-analyst/frameworks/analysis-traps.md`
- Signal versus noise: **held**.
  `marketing-analyst/frameworks/signal-vs-noise.md`
- Baselines, seasonality and trend decomposition: **held**.
  `marketing-analyst/frameworks/baselines-seasonality.md`
- Time series forecasting: **held**.
  `marketing-analyst/playbooks/forecast-and-pacing.md`
- Anomaly detection methods: **thin**.
`marketing-analyst/playbooks/anomaly-alerts.md` sets thresholds; no statistical
  detection method (control charts, seasonal residuals)
- Causal inference (diff-in-diff, synthetic control): **thin**.
  `marketing-analyst/frameworks/media-mix-incrementality.md`;
  difference-in-differences and synthetic control not worked

**Marketing science**

- Attribution models (last click, data-driven): **held**.
  `marketing-analyst/playbooks/attribution-incrementality.md`,
  `measurement/attribution.md`
- Incrementality and geo tests: **held**. `measurement/incrementality.md`,
  `marketing-analyst/frameworks/media-mix-incrementality.md`
- Marketing mix modelling: **held**.
  `marketing-analyst/frameworks/mix-model-spec.md`
- Experiment design and analysis: **held**.
  `marketing-analyst/playbooks/experiment-analysis.md`
- Creative testing and reading: **held**.
  `marketing-analyst/frameworks/creative-test-reading.md`
- Brand measurement and tracking: **held**.
  `marketing-analyst/frameworks/brand-measurement.md`,
  `brand-perception-tracking.md`
- Share of search and brand metrics: **thin**. Named in
  `marketing-analyst/frameworks/brand-measurement.md`; no method (query set,
  ratio, lag)
- Cohorts, LTV and retention: **held**.
  `marketing-analyst/frameworks/cohort-ltv-funnel.md`
- Funnel analysis and drop-offs: **held**.
  `marketing-analyst/frameworks/cohort-ltv-funnel.md`
- Customer segmentation (RFM, clustering): **missing**. No RFM, clustering and
  segment-profile method
- Propensity and churn models: **missing**. No propensity, churn and uplift
  modelling
- Customer lifetime value modelling: **held**.
  `marketing-analyst/frameworks/cohort-ltv-funnel.md`,
  `measurement/ltv-and-cac-uncertainty.md`
- Opportunity sizing and forecasting: **held**.
  `marketing-analyst/frameworks/opportunity-sizing.md`
- Budget allocation and marginal returns: **thin**.
  `marketing-analyst/frameworks/media-mix-incrementality.md`; no response-curve
  and marginal-return method
- Pricing and promotion analysis: **missing**. No price elasticity or
  promotion-lift analysis
- SEO and organic analysis: **thin**. `measurement/kpi-traffic-conversion.md`;
  organic reporting sits in the SEO pack
- Email and CRM analytics: **held**.
  `marketing-analyst/frameworks/list-health-and-deliverability.md`
- Social and influencer analytics: **thin**.
  `measurement/kpi-reach-engagement.md`; no influencer-lift and social-listening
  analytics method
- App analytics and mobile measurement: **thin**.
  `app-marketing/attribution-partners.md`, `skan-adattributionkit.md`; no app
  cohort and retention analytics in the analyst pack
- Ecommerce analytics: **thin**. `ecommerce/unit-economics.md`; no basket, AOV,
  repeat and category analysis method
- Marketplace and retail media analytics: **held**.
  `ecommerce/retail-media-measurement.md`
- Clean rooms and first-party data: **held**.
  `measurement/clean-rooms-and-tag-gateway.md`,
  `measurement/first-party-data-stack.md`
- Unit economics, CAC, payback, margin: **held**.
  `measurement/unit-economics.md`
- Currency, AED, VAT and local reporting: **held**. `marketing-analyst/uae.md`
### UAE

**UAE**

- Ramadan, Eid and sale seasonality: **held**.
  `marketing-analyst/playbooks/forecast-and-pacing.md`
- WhatsApp leads and offline closing: **held**. `marketing-analyst/uae.md`,
  `marketing-analyst/frameworks/personal-data-reports.md`
- Gulf time zone and working week: **held**. `marketing-analyst/uae.md`
- Arabic data and name matching: **thin**.
  `marketing-analyst/frameworks/data-quality-checks.md`; no Arabic name and
  address matching rules
- Benchmarks for UAE sectors: **held**. `measurement/benchmarks.md`,
  `industry-playbooks/sector-benchmarks.md`
- UAE data protection in analytics: **thin**.
  `marketing-analyst/frameworks/personal-data-reports.md`; legal duty sits in
  `compliance/data-protection.md`
### Choosing the approach

**Choosing the approach**

- Choosing the measurement method for a question: **held**.
  `measurement/choosing-a-method.md`,
  `marketing-analyst/playbooks/measurement-method.md`
- Choosing chart and report form for the reader: **held**.
  `marketing-analyst/frameworks/chart-choice.md`
- Choosing between attribution, test and model: **held**.
  `marketing-analyst/playbooks/attribution-incrementality.md`
- Recording why other methods were rejected: **thin**. Method playbook states
  limits; no why-not record in the report template

## Tools of a top practitioner

Each: can the agency use it, and is it taught to vendor depth.

- GA4 and Looker Studio. Use: free. Depth: partly.
  `marketing-analyst/frameworks/analytics-data-model.md`, `dashboard-tool.md`
- BigQuery. Use: free tier; paid usage needs the owner. Depth: partly.
`marketing-analyst/frameworks/sql-and-bigquery.md`; no query-cost, partitioning
  and GA4 export schema reference
- Google Tag Manager. Use: free. Depth: partly. `measurement/tracking-stack.md`
- Python (pandas, statsmodels), R. Use: open-source. Depth: no. Not taught
- Meta Robyn and Google Meridian (MMM). Use: open-source. Depth: partly.
  `marketing-analyst/frameworks/mix-model-spec.md` names them; no run guide
- DuckDB, SQLite and dbt. Use: open-source. Depth: no. Not taught
- Microsoft Clarity and Hotjar. Use: Clarity free; Hotjar paid, needs the owner.
  Depth: partly. `measurement/replay-and-heatmap-consent.md` covers consent only
- Apps Script and Google Sheets. Use: free. Depth: partly.
  `marketing-analyst/frameworks/spreadsheet-methods.md`
- Adjust, AppsFlyer, Singular. Use: paid, needs the owner. Depth: partly.
  `app-marketing/attribution-partners.md`; paid
- Tableau and Power BI. Use: paid, needs the owner. Depth: partly.
  `marketing-analyst/frameworks/dashboard-tool.md`; paid
- Platform reporting APIs (Meta, Google Ads, TikTok). Use: ledger. Depth: yes.
  `marketing-analyst/frameworks/reporting-apis.md`
- Pull checks script. Use: in the repository. Depth: yes.
  `marketing-analyst/scripts/pull-checks.mjs`

## Gaps ranked by UAE client need

1. Unit N1, statistics core (9 topics): descriptive statistics and
   outliers,
regression, Bayesian reading, multiple comparisons,
   statistical anomaly
detection, causal inference (difference in
   differences, synthetic control),
response curves and marginal
   returns, share of search method, power by
metric. Adds
   `frameworks/descriptive-statistics.md`,
`frameworks/regression.md`,
   `frameworks/bayesian-reading.md`,
`frameworks/causal-methods.md`,
   `frameworks/response-curves.md`.
2. Unit N2,
customer and commerce analytics (9 topics): segmentation
   (RFM, clusters),
propensity and churn, price and promotion lift,
   basket and AOV analysis, app
cohort analytics, social and influencer
   lift, organic analytics, Arabic name
matching, Arabic report rules.
   Adds `frameworks/segmentation-rfm.md`,
`frameworks/propensity-churn.md`,
   `frameworks/promotion-lift.md`,
`frameworks/basket-analysis.md`.
3. Unit N3, tooling depth (8 topics): Python
and R recipes, GTM
   reference, BigQuery cost and GA4 export schema, pipelines
and
   scheduling, DuckDB, Robyn and Meridian run guides, Clarity setup,
  
Looker Studio blends. Adds `frameworks/python-recipes.md`,
  
`frameworks/gtm-reference.md`, `frameworks/bigquery-cost-and-schema.md`,
  
`frameworks/mmm-run-guide.md`.
4. Unit N4, reporting for UAE readers (3 topics):
Arabic and bilingual
   reports, UAE data protection in reports, ecommerce
reporting packs.
   Adds `frameworks/arabic-reporting.md`.

