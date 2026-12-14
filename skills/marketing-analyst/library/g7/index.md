# Statistics depth and customer analytics: index (unit G7)

Read this file to find the right method. Each entry says when to read
it. Older files stay in [SKILL.md](../../SKILL.md). The brief names this
file `g7-index`; the pack check requires the name `index.md` here.
All figures from own runs are invented and dated 2026-12-13.

## Statistics core

- [Descriptive statistics](descriptive-statistics.md): read before any
  average of money or time, and when one big value moves a total.
- [Regression](regression.md): read to measure how much X moves Y.
- [Bayesian reading](bayesian-reading.md): read for "chance B beats A"
  or low-traffic tests.
- [Multiple comparisons](multiple-comparisons.md): read when many cuts or
  daily looks produce a "win".
- [Anomaly detection](anomaly-detection.md): read to build a rule that
  alerts rarely and catches real breaks.
- [Causal methods](causal-methods.md): read when something ran without a
  randomised test and the client asks what it caused.
- [Response curves](response-curves.md): read to decide where the next
  dirham goes.
- [Share of search](share-of-search.md): read to track brand strength
  against rivals.
- [Power by metric](power-by-metric.md): read to size a test and say how
  long it runs.

## Customer and commerce analytics

- [Segmentation: RFM and clusters](segmentation-rfm.md): read to group
  customers into actionable segments.
- [Propensity, churn and uplift](propensity-churn.md): read to rank a list.
- [Price elasticity and promotion lift](promotion-lift.md): read after
  a sale or before a price change.
- [Basket, AOV and repeat](basket-analysis.md): read for e-commerce
  order-value and cross-sell questions.
- [App cohorts](app-cohorts.md): read for install-to-value in an app.
- [Social and influencer lift](social-influencer-lift.md): read to judge a
  creator or social push.
- [Organic analytics](organic-analytics.md): read to read Search Console
  with GA4.
- [Arabic name and address matching](arabic-name-matching.md): read
  before joining lists across scripts.
- [Arabic and bilingual report rules](arabic-reporting.md): read for
  numbers, direction and charts in Arabic.

## Playbooks (brief to hand-in, each with a quality gate)

- [Statistics readout](playbook-statistics-readout.md): read before any
  number goes to a client as a finding.
- [Causal readout](playbook-causal-readout.md): read for a "what did it
  cause" question without a test.
- [Customer segments and lists](playbook-customer-analytics.md): read to
  deliver segments or a ranked list.

## Worked examples (invented UAE businesses)

- [Zahra Home: statistics readout](example-stats-readout-zahra-home.md).
- [Rawaq Cafés: causal readout](example-causal-readout-sharjah-cafes.md).
- [Najm Pharmacy: customer groups](example-rfm-najm-pharmacy.md).

## Script

`scripts/stat-checks.mjs` (outliers, bh, n-prop, n-mean) with its test
`scripts/stat-checks.test.mjs`.
