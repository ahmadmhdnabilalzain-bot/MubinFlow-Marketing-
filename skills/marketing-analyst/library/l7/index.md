# Tooling depth and reporting for UAE readers: index (unit L7)

Read this file to find the right method. Each entry says when to read
it. Older files stay in [SKILL.md](../../SKILL.md). Own runs are dated
2026-12-14 and use invented data.

## Tooling (N3)

- [Python and R recipes](python-recipes.md): read before analysis in code.
- [Google Tag Manager reference](gtm-reference.md): read to build or
  debug a container.
- [BigQuery cost and GA4 export](bigquery-cost-and-schema.md): read before
  any query on the export.
- [Pipelines and scheduling](pipelines-and-scheduling.md): read to make a
  table refresh safely.
- [DuckDB for local analysis](duckdb-local-analysis.md): read for large
  files without a warehouse.
- [Robyn and Meridian run guide](mmm-run-guide.md): read to run a mix
  model.
- [Clarity setup](clarity-setup.md): read to add recordings and heatmaps.
- [Looker Studio blends](looker-blends.md): read to join two sources.

## Reporting for UAE readers (N4)

- [Arabic and bilingual reports](../g7/arabic-reporting.md): read for
  numbers, direction and charts in Arabic.
- [Data protection in reports](report-data-protection.md): read before a
  report holds person-level data.
- [Ecommerce reporting pack](ecommerce-reporting-pack.md): read for a shop's
  monthly report.

## Playbooks (brief to hand-in, each with a quality gate)

- [Warehouse build](playbook-warehouse-build.md): GA4 export to a reporting
  table.
- [Ecommerce report](playbook-ecommerce-report.md): the monthly shop report.

## Worked examples (invented UAE businesses)

- [Sidra Books: export to table](example-warehouse-sidra-books.md).
- [Mirsal Fresh: shop report](example-ecommerce-mirsal-fresh.md).

## Script

`scripts/export-checks.mjs` (gaps, cost, fanout) with its test
`scripts/export-checks.test.mjs`.
