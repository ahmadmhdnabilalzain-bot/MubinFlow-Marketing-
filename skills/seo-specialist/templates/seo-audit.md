# Template: seo-audit

Artifact `seo-audit`: technical and content SEO audit. Produced by the
SEO specialist, signed off by the performance-lead. Run it through
[the audit playbook](../playbooks/seo-audit-run.md). The whole structure
is in the block below; the notes outside it are for the author.

```
# Technical and content SEO audit (`seo-audit`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off
- Built from: `client-brief` v<n>, `access-checklist` v<n>,
  `measurement-plan` v<n>, then the crawl exports by file name
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Scope and context
- Site and hosts: addresses audited; languages and sections in scope.
- Data used: tool and date range for each (Search Console, analytics,
  crawl); one line each, dates as YYYY-MM-DD.
- Not seen: what you could not see (logs, staging, access) and why.

## Verdict
- Indexing, rendering and speed, architecture, content and intent,
  links and trust: one line each, red, amber or green and a reason.
- Biggest constraint on organic growth: one sentence.

## Baseline
| Measure | Last 3 months | Last 12 months | Source report |
|---------|---------------|----------------|---------------|
Rows: organic clicks, impressions, non-brand share (percentage), indexed
pages, organic conversions. Write "Not known:" and how it will be found
if a cell cannot be filled.

## Findings
| Id | Finding | URLs affected | Share of site | Priority |
|----|---------|---------------|---------------|----------|
One row per finding; Id F-01 upward; counts are numbers, share is a
percentage, priority is impact times confidence over effort in days.

| Id | Fix | Owner | Effort | Effect | Confidence |
|----|-----|-------|--------|--------|------------|
Same ids; fix precise enough for a developer; owner is an agent id;
effort in hours; effect a range with its basis; confidence high, medium
or low, tagged `[judgment]` where it is your estimate.

## Quick wins
| Page | Exact edit | Effort |
|------|------------|--------|
Up to ten edits under a day each that need no developer.

## Not an issue
| Item flagged | Checked how | Why rejected |
|--------------|-------------|--------------|
What a tool flagged and you rejected, so nobody re-raises it.

## Appendix
- Crawl settings: user agent, rendering mode, limits.
- Exports saved: file names and dates.
- Sources cited: source ids.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, dependencies, client decisions and the re-audit date, one per
row; owner an agent id or a named role; due a date.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row for `web-developer` (changes to apply, by change set id) and one
for `copywriter` (pages needing content, by brief id); by a date.
```
