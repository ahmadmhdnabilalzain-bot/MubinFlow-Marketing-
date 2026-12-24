# Template: seo-change-set

Artifact `seo-change-set`: on-page and technical changes to implement. Built
with [the change-set playbook](../playbooks/on-page-change-set.md). The whole
structure is in the block below. The web-developer reads, for each change, the
page, the change, the reason, the priority and the effort; the copywriter
reads the body-copy rows. Any change to a live site is a release by the client
(release level, LEDGER 4a), or applied under a standing release. On a client's
own live site there is one rule: we never hold a client's password; a change
set is handed over as a ready package, or applied only where the client gave
access by their platform's own grant and pressed yes for that very set.

```
# On-page and technical changes to implement (`seo-change-set`)

- Client: client name
- Version: v<n>, <YYYY-MM-DD>
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `seo-audit` v<n>, `keyword-map` v<n>
- Sign-off: `performance-lead`, <YYYY-MM-DD>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>

## Scope and purpose
- Change set id: CS-n.
- Site: the address the changes apply to.
- Classes: one or more of content, template, redirect, robots, indexing,
  structured data, speed.
- Answers: finding ids and cluster ids it responds to, ids only.
- Planned launch: YYYY-MM-DD.
- Applied by: the client from the ready package, or an agent id where the
  client gave their platform's own grant and pressed yes for this set.
- Test or rollout: one of test, rollout with monitoring.

## Changes
| Id | Strand | Page | Change | Priority | Effort |
|----|--------|------|--------|----------|--------|
One row per page or template; Id CR-01 upward; strand SEO, GEO, AEO,
AIO or SXO; page a path or the
template and its rule; change in a few words; priority 1 is first;
effort in hours.

## Strands
| Strand | Changes | Check before | Check after | Report line |
|--------|---------|--------------|-------------|-------------|
One row for each strand a change touches, none for a strand it does
not. Changes: ids of its rows above, each listed in exactly one row.
Check before and after: what is read on the live page (for AEO the
answer block and its markup; for AIO the page's snippet eligibility; for
SXO the first screen on a phone, speed and the next step; for GEO the
crawler rules and the facts; for SEO title, index and links). Report
line: the measure the ranking report reads it by. No rank, citation or
inclusion is promised.

## Field changes
- One bullet per field changed: change id, field, current value, new
  value, reason. Fields: title, description, H1, body, canonical,
  robots, internal links with anchors, structured data, alt text. The
  reason is one line tied to a cluster or finding id. Arabic pages name
  the paired URL and carry the Arabic text with an English gloss.

## Template rules
- Pattern: the rule that builds the value, one line per template.
- Fields drawn on: the CMS fields the pattern reads.
- Samples: five rendered outputs, one per line.
- Edge cases: one line each (missing field, long name, Arabic).

## Redirects
| Old URL | New URL | Status | Reason |
|---------|---------|--------|--------|
One hop only; status 301 or 308; "Not applicable:" and why if none.

## Do not touch
- Pages that already perform and are not to be edited, with why.

## Checks and rollback
- Checks: the checks run from the change-set review checklist.
- Checks run by: an agent id.
- Rollback: how to revert within a day.
- Rollback decided by: an agent id or a named person and role.

## Measurement
- Metric and comparison set: one line each.
- Window: from YYYY-MM-DD to YYYY-MM-DD.
- Excluded dates: dates not read, or "none".
- Keep if: the result that keeps the change.
- Reverse if: the result that reverses it.
- If inconclusive: what happens next.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Dependencies, copy still to be written, regulator or expert checks;
owner an agent id or a named person and role; due a date or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row for `web-developer` (apply the rows, send the `qa-report`) and
one for `copywriter` (body copy by brief id); by a date.
```
