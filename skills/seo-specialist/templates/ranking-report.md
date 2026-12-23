# Template: ranking-report

Artifact `ranking-report`: organic search ranking and traffic report for an
order. Built with [the report playbook](../playbooks/monitoring-report.md). The
client reads the headline and next steps; the marketing-analyst reads the
scorecard and method note. KPI names and definitions come from the measurement
pack. The optimisation plan is written from this report and also useful here as
context. The whole structure is in the block below.

```
# Organic search ranking and traffic report (`ranking-report`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `measurement-plan` v<n>, `seo-change-set` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>

## Headline
- Five lines at most: non-brand clicks against last month and last year,
  organic leads, the one driver, the one risk, the decision needed.

## Scorecard
| KPI | This month | Last month | Last year | Target |
|-----|------------|------------|-----------|--------|
Rows: non-brand clicks, impressions, organic conversions, indexed valid
pages, vitals pass rate (percentage of URL groups), referring domains
won. Cells are numbers or percentages, each in its own unit; a cell that
cannot be filled reads "Not known:" and how it will be found. Targets
are in the same unit as the measure, so "41" is a count and its target
"44" sits in the target column.

## What changed and why
- Each movement above 15 per cent: the cause and its evidence, or
  "cause not established" and what will settle it.

## Work shipped
| Change set | Date made live | What changed | First read |
|------------|----------------|--------------|------------|
One row per change set made live; id CS-n, a date, one line, and the
first read against its decision rule; no effect claimed inside the
window.

## Rankings
| Cluster | Terms tracked | In top 3 | In top 10 | Change |
|---------|---------------|----------|-----------|--------|
Per cluster id, English and Arabic separate; counts and a signed change.

## Strands
| Strand | Measure | This month | Last month | Source | Reading |
|--------|---------|------------|------------|--------|---------|
Five rows: SEO (ranking in results), GEO (cited by generative
assistants), AEO (the direct answer: snippets, people-also-ask, voice),
AIO (included in a search engine's own generated answer) and SXO (the
page a searcher lands on). One measure each: for example non-brand
clicks; share of prompts naming the client, as a range; pages holding a
snippet; Search Console generative-answer clicks; conversions per organic
visit. Cells are numbers or percentages in their own unit, or "Not
known:" and how it will be found. Reading: one line, the cause or "cause
not established"; no rank, citation or inclusion is promised.

## Local and links
- Business Profile views, calls, direction requests (numbers or "Not
  known:" and how it will be found), review count, rating, reply rate
  (percentage). "Not applicable:" and why for a client with no profile.

| Link won | Followed | Page lifted |
|----------|----------|-------------|
One row per link won; followed yes or no; the page it lifted by path.

- Outreach in progress: pieces offered, to whom, and status, or "none".

## Method note
- Data sources: one line each, for example Search Console, analytics.
- Date range: from YYYY-MM-DD to YYYY-MM-DD.
- Tracker country, device, city and language: one line.
- Terms tracked: a number.
- Brand term list version: vN, and the date of its last change.
- Collection changes: what changed in how data is collected, or "none".

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, indexing or speed problems, decisions the client must make;
owner an agent id or a named person and role; due a date or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row for `marketing-analyst` (what to take into the client report and
which figures to reconcile); one row for `performance-lead` (what moves in
the optimisation plan); one row for `account-manager` (what to show
the client, from the signed report); by a date.
```
