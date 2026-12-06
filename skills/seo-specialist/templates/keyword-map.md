# Keyword clusters mapped to pages (`keyword-map`)

- Client: name of the client
- Version: v1, date written
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `research-dossier` v1, `marketing-strategy` v1
- Sign-off: `performance-lead`, date

Artifact `keyword-map`: keyword clusters mapped to pages. Built with
[the keyword playbook](../playbooks/keyword-research.md).

## Structure

### 1. Scope and context
- Client, market (country, language), date, data sources and the date of
  each volume export, the seed method. Volumes are monthly estimates from
  a tool; say which, and label any example figure "illustrative".

### 2. Method note
- How seeds were found, how languages were researched separately, how
  clusters were formed (SERP overlap threshold used), what was excluded.

### 3. Cluster table (one block per cluster)
- Cluster id and name: the intent in plain words.
- Language: English, Arabic, or both with the separate cluster ids.
- Head term and variants: the main keyword, spelling variants, Arabic in
  Arabic script and in Latin letters where people type it.
- Intent: informational, commercial investigation, transactional,
  navigational, local. One per cluster.
- Volume (sum of the cluster, deduplicated) and trend direction.
- Difficulty signal: the one you used and why it fits this client.
- Business value: how the cluster ties to a service or product, to margin
  and to a goal in the `client-brief`.
- SERP type: what ranks (product pages, guides, listings, map pack, video)
  and the page type to build.
- Target URL: existing or to create; one primary URL per cluster.
- Current position and URL ranking, if any; cannibalisation flag.
- Action: optimise, create, merge, redirect or leave.
- Priority and sequence.

### 4. Cannibalisation list
- Pairs of URLs competing for one intent, the chosen winner, the action.

### 5. Gaps and not-pursued
- Clusters not pursued with the reason (volume too low, intent mismatch,
  out of capacity, no compliant content).

Copywriter briefs and web-developer changes are rows of Hand-off.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risk, open decision or dependency, one per row | role | date |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| Role receiving the work | The next action | date |
