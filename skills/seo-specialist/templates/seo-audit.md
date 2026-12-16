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
  `measurement-plan` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Scope and context
- Hosts: addresses audited, one per line.
- Platform: the CMS or store platform.
- Languages: languages in scope.
- Sections: parts of the site in scope.
- Data used: one line per tool (Search Console, analytics, crawl) in
  the form "tool; from YYYY-MM-DD to YYYY-MM-DD".
- Not seen: what you could not see (logs, staging, access).
- Why not seen: the reason, one line each.

## Verdict
- Indexing, rendering and speed, architecture, content and intent,
  links and trust: one line each in the form "area: rating; reason".
  Rating is red, amber or green.
- Biggest constraint on organic growth: one sentence.

## Baseline
| Measure | Last 3 months | Last 12 months | Source report |
|---------|---------------|----------------|---------------|
Rows: organic clicks, impressions, non-brand share (percentage), indexed
pages, organic conversions. Counts are numbers. A cell that cannot be
filled reads "Not known:" and how it will be found.

## Findings
| Id | Strand | Finding | URLs affected | Share of site | Priority |
|----|--------|---------|---------------|---------------|----------|
One row per finding; Id F-01 upward; strand is SEO, GEO, AEO, AIO or
SXO; counts are numbers, share is a percentage, priority is impact times
confidence over effort in days.

| Id | Fix | Owner | Effort | Effect | Confidence |
|----|-----|-------|--------|--------|------------|
Same ids; fix precise enough for a developer; owner is an agent id;
effort in hours.

| Id | Effect | Confidence |
|----|--------|------------|
Effect a range with its basis, tagged `[judgment]` where it is your
estimate; confidence high, medium or low.

- Evidence: one bullet per finding id with three sample URLs and the
  crawl field or report that shows it.

## Strands
| Strand | Rating | Checks run | Not read | Report line |
|--------|--------|------------|----------|-------------|
Five rows: SEO (ranking in results), GEO (cited by generative
assistants), AEO (the direct answer: snippets, people-also-ask, voice),
AIO (included in a search engine's own generated answer) and SXO (the
page a searcher lands on: intent, speed, phone, next step). Rating red,
amber or green. Checks run: what was opened and measured. Not read: what
could not be seen, never empty without "nothing". Report line: the
measure the ranking report will carry for the strand; no rank, citation
or inclusion is promised.

## Quick wins
| Page | Exact edit | Effort |
|------|------------|--------|
Up to ten edits under a day each that need no developer.

## Not an issue
| Item flagged | Checked how | Why rejected |
|--------------|-------------|--------------|
What a tool flagged and you rejected, so nobody re-raises it.

## Appendix
- Crawl user agent: the agent string used.
- Crawl rendering mode: raw, rendered or both.
- Crawl limits: depth and URL caps.
- Exports saved: file names and dates.
- Sources cited: source ids.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, dependencies, client decisions and the re-audit date, one per
row; owner an agent id or a named person and role; due a date or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row for `web-developer` (changes to apply, by change set id) and one
for `copywriter` (pages needing content, by brief id); by a date.
```
