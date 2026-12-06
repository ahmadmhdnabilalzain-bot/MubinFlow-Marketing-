# Template: ranking-report

Artifact `ranking-report`: monthly organic search ranking and traffic
report. Built with [the report playbook](../playbooks/monitoring-report.md).
The client reads the headline and next steps; the marketing-analyst
reads the scorecard and method note. KPI names and definitions come from
the measurement pack. The whole structure is in the block below.

```
# Organic search ranking and traffic report (`ranking-report`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `measurement-plan` v<n>, `seo-change-set` v<n>,
  then Search Console and analytics exports by month; the optimisation
  plan is also useful, since it is written from this report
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
won; numbers, percentages or "Not known:" with how it will be found.

## What changed and why
- Each movement above 15 per cent: the cause and its evidence, or
  "cause not established" and what will settle it.

## Work shipped
- Changes made live with dates, the change set id, and the first read
  against its decision rule; no effect claimed inside the window.

## Rankings
| Cluster | Terms tracked | In top 3 | In top 10 | Change |
|---------|---------------|----------|-----------|--------|
Per cluster id, English and Arabic separate; counts and a signed change.

## Local and links
- Business Profile views, calls, direction requests, review count and
  rating, reply rate; links won with the page lifted. "Not applicable:"
  and why for a client with no local profile.

## Method note
- Data sources and date ranges, tracker country, device and city, brand
  term list version, anything that changed in how data is collected.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, indexing or speed problems, decisions the client must make;
owner an agent id or a named role; due a date.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row for `marketing-analyst` (what to take into the client report and
which figures to reconcile); by a date.
```
