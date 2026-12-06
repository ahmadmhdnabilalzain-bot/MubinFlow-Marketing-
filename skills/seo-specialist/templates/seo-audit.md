# Technical and content SEO audit (`seo-audit`)

- Client: name of the client
- Version: v1, date written
- Author: `seo-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `client-brief` v1, `access-checklist` v1, `measurement-plan` v1
- Sign-off: `performance-lead`, date

Artifact `seo-audit`: technical and content SEO audit. Produced by the
SEO specialist, signed off by the performance-lead. Run through
[the audit playbook](../playbooks/seo-audit-run.md).

## Structure

### 1. Scope and context
- Client, site, date, audit scope (hosts, languages, sections), tools and
  data used with their date ranges. Say what you could not see (no log
  files, no Search Console access, no staging).

### 2. Verdict in five lines
- One line each: indexing health, rendering and speed, architecture,
  content and intent fit, links and trust. Use red, amber or green and a
  reason. A senior states the single biggest constraint on organic growth
  first.

### 3. Baseline
- Organic clicks, impressions, non-brand share, indexed pages, pages with
  clicks, sessions and conversions from organic for the last 3 and 12
  months (Search Console and analytics). Fill the cell with the figure and
  its source report; leave nothing blank, write "not available" and why.

### 4. Findings table (list form, one block per finding)
- Id: F-01 upward.
- Finding: what is wrong in one sentence.
- Evidence: URL sample (3 to 5), the crawl field or report, the count of
  affected URLs and the share of the site.
- Why it matters: the mechanism, in terms of crawling, indexing or
  clicks, and the client-level consequence.
- Fix: the specific change, precise enough for a developer.
- Owner and effort: role, and hours or days.
- Expected effect and confidence: range, and high, medium or low with the
  reason. Mark `[judgment]` where it is your estimate.
- Priority: score from the prioritisation rule in the audit playbook.

### 5. Quick wins (under a day each, no developer dependency)
- Up to ten; each names the page and the exact edit.

### 6. Not an issue
- Items a tool flagged that you checked and rejected, with the reason.
  This stops the next reader re-raising them.

### 7. Appendix
- Crawl settings, sampling method, exports saved (file names), sources
  cited with ids.

Risks, dependencies and client decisions are rows of Open items; the
roadmap hand-off to `seo-change-set` ids is a row of Hand-off.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risk, open decision or dependency, one per row | role | date |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| Role receiving the work | The next action | date |
