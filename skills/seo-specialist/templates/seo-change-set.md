# On-page and technical changes to implement (`seo-change-set`)

- Client: name of the client
- Version: v1, date written
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `seo-audit` v1, `keyword-map` v1
- Sign-off: `performance-lead`, date
- Release: who, date, level 1 | standing release name

Artifact `seo-change-set`: on-page and technical changes to implement.
Built with [the change-set playbook](../playbooks/on-page-change-set.md).

## Structure

### 1. Scope and context
- Client, site, release name, date, author, implementer, planned launch
  and review date. The change class: content, template, redirect, robots,
  structured data, speed. Say if it is a test and how it will be measured.

### 2. Why this set
- The findings or clusters it answers (ids from `seo-audit` and
  `keyword-map`), the expected effect and the measurement window.

### 3. Change rows (one block per URL or template)
- Id and URL (or template and rule that selects URLs).
- Current value and new value, side by side, for each field changed:
  title, meta description, H1, headings, body edits, canonical, robots
  meta, internal links added or removed with anchors and destinations,
  structured data type and fields, image alt text, redirect source and
  target and status code.
- Reason in one line, tied to a keyword cluster or finding.
- Language and the paired URL in the other language.
- Character and pixel checks done (see titles framework).
- Owner and status.

### 4. Rules for templates
- For rule-based changes: the pattern, the fields it draws on, a sample
  of five rendered outputs, edge cases (missing field, long name, Arabic).

### 5. Redirect map
- Old URL, new URL, status, reason. One hop only.

### 6. Do-not-touch list
- URLs that already perform, so nobody edits them without agreement.

### 7. Pre-launch checks and rollback
- The checks from [change-set review](../checklists/change-set-review.md),
  and how to revert within a day if clicks fall.

### 8. Measurement
- Metrics, the comparison set, start and end of the window, the decision
  rule (what result keeps the change, what reverses it).

Dependencies and rollback owners are rows of Open items; the
implementer and the `qa-report` confirmation are rows of Hand-off.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risk, open decision or dependency, one per row | role | date |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| Role receiving the work | The next action | date |
