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
  `client-brief` v<n>, then the keyword exports by file name
- Sign-off: `performance-lead`, <YYYY-MM-DD>

## Scope and method
- Market and languages: country, languages, each researched separately.
- Data sources: tool name and export date (YYYY-MM-DD) for each.
- Clustering rule: results-page overlap used (shared URLs of the top 10).
- Excluded: terms left out and why (regulated claims, out of scope).

## Clusters
| Id | Head term | Language | Intent | Volume |
|----|-----------|----------|--------|--------|
One row per cluster; Id C1 upward; language English, Arabic or Both;
intent one of informational, commercial, transactional, navigational,
local; volume a monthly number summed without duplicates.

- Variants: one line per cluster id with spelling variants, Arabic in
  Arabic script with an English gloss, and Latin-letter spellings.

| Id | Value | Difficulty | Target URL | Action |
|----|-------|------------|------------|--------|
Same ids; value 1 to 5 tied to margin or lead quality; difficulty the
signal used and its tool; target URL one per cluster; action one of
optimise, create, merge, leave. Row order is the priority.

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
id or a named role; due a date.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row each for `copywriter` (briefs by id), `ppc-specialist` (terms
already ranked, to bid on or not) and `marketing-strategist` (demand
facts for the strategy); by a date.
```
