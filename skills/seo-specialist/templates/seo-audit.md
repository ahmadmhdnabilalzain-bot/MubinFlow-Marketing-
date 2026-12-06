# Template: seo-audit

Artifact `seo-audit`: technical and content SEO audit. Produced by the
SEO specialist, signed off by the performance-lead. Run through
[the audit playbook](../playbooks/seo-audit-run.md).

## Structure

### 1. Header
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

### 6. Risks and dependencies
- What can go wrong with each large fix, what must be done first, what
  needs the client's decision.

### 7. Not an issue
- Items a tool flagged that you checked and rejected, with the reason.
  This stops the next reader re-raising them.

### 8. Roadmap handoff
- The top fixes in order, mapped to a `seo-change-set` id, and the
  re-audit date.

### 9. Appendix
- Crawl settings, sampling method, exports saved (file names), sources
  cited with ids.
