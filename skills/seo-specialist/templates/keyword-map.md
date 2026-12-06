# Template: keyword-map

Artifact `keyword-map`: keyword clusters mapped to pages. Built with
[the keyword playbook](../playbooks/keyword-research.md). The whole
structure is in the block below. Volumes are monthly estimates from a
tool: state the tool and the export date, and label example figures
illustrative.

```
# Keyword clusters mapped to pages (`keyword-map`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off
- Built from: `research-dossier` v<n>, `marketing-strategy` v<n>,
  `client-brief` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Scope and method
- Market and languages: country, languages, each researched separately.
- Data source: one line per tool in the form "tool; export date
  YYYY-MM-DD; note" (for example, volumes illustrative); export file
  names go here too.
- Shared top-10 URLs needed: a number; two phrases share a cluster when
  that many of their top 10 results match.
- Excluded: one line per term in the form "term; reason" (regulated
  claims, out of scope).

## Clusters
| Id | Head term | Language | Intent | Volume |
|----|-----------|----------|--------|--------|
One row per cluster; Id C1 upward; language English, Arabic or Both;
intent one of informational, commercial, transactional, navigational,
local; volume a monthly number summed without duplicates.

- Variants: one line per cluster id with spelling variants, Arabic in
  Arabic script each with an English gloss, and Latin-letter spellings.

| Id | Value | Difficulty signal | Difficulty score |
|----|-------|-------------------|------------------|
Same ids; value 1 to 5 tied to margin or lead quality; signal the
measure used and its tool; score a number, or "Not applicable:" and why.

| Id | Target URL | Action |
|----|------------|--------|
Same ids; one target URL per cluster, a URL or a path, never a count;
action one of optimise, create, merge, leave. Row order is the priority.

| Id | Results page | Position now | Trend |
|----|--------------|--------------|-------|
What ranks and the page type to build; position a number or "none";
trend up, flat or down.

## Cannibalisation
| URL A | URL B | Winner | Action |
|-------|-------|--------|--------|
Pairs competing for one intent; "Not applicable:" and why if none.

## Not pursued
| Cluster or term | Reason |
|-----------------|--------|
Volume too low, intent mismatch, no capacity, no compliant content.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Open decisions, regulator or expert checks, dependencies; owner an agent
id or a named person and role; due a date or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row each for `copywriter` (briefs by id), `ppc-specialist` (terms
already ranked, to bid on or not) and `marketing-strategist` (demand
facts for the strategy); by a date.
```
