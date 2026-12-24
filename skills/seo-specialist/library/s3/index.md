# Research depth: index (unit M3)

Read this file to find the right method. Each entry says when to read
it. Older files stay in [SKILL.md](../../SKILL.md). Own runs are dated
2026-12-14.

## Methods

- [Demand forecasting](demand-forecasting.md): read to time a season,
  size demand or tell a calendar swing from a fall.
- [Google Trends craft](google-trends-craft.md): read to compare
  spellings or get a shape; never for volumes.
- [Question mining](question-mining.md): read to collect, group and
  place real questions.
- [Scaled content](scaled-content-policy.md): read before any batch of
  pages made by a tool, a feed or a template.
- [Python for SEO](python-for-seo.md): read when a sheet is too small
  or a pull repeats.
- [BigQuery for SEO](bigquery-for-seo.md): read before starting the
  Search Console export or writing SQL on it.
- [Log analyser tools](log-analyser-tools.md): read to pick and run a
  tool on server logs.

## Playbook and case

- [Demand, questions and scale brief](research-depth-brief.md)
- [Case: Hamsa Cooling (invented)](research-example-hamsa-cooling.md)

## Script

`scripts/check-demand-series.mjs` checks a monthly demand series for
the faults a senior looks for before a forecast: under 24 months,
missing months, zero or negative values, a single month far above the
rest, and a series ending with a partial month. Its tests are beside
it. You have no shell: the web-developer runs it on your series.
