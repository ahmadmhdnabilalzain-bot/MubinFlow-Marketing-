# Playbook: first 90 days on a new client

Trigger: signed client, access granted. Inputs: `client-brief`,
`access-checklist`, `measurement-plan`, `budget-allocation`,
`marketing-strategy`. Outputs: `seo-audit`, `keyword-map`, first
`seo-change-set`, first `ranking-report`.

The order below follows one rule: remove what stops crawling and
indexing, then match pages to demand, then build authority. Authority
work on a site that cannot be indexed is wasted money.

## Days 1 to 14: access, baseline, safety

1. Obtain access and tracking verification. Done when Search Console
   (domain property), analytics, tag manager and CMS are confirmed and
   the conversion events fire (test one lead yourself).
2. Agree in writing what counts as a qualified lead (for example, for
   Tharwa: a company with at least AED 3 million turnover that booked a
   discovery call) and which analytics event records it; no reporting
   starts before this is signed off by the client. For regulated
   content (medical, tax), name the reviewer and the date by which each
   piece is checked before it is published. Done when both are in the
   change log. Then record the baseline in the scorecard before touching
   anything. Done
   when 16 months of Search Console data are exported and saved.
3. Start a change log shared with the client and the developer. Done
   when every edit from day one, including the client's own, is dated.
4. Fix emergencies the same week: accidental noindex, robots blocking
   the site, broken sitemap, expired certificate, a staging site
   indexed. Done when the live inspection shows each fixed.
5. Run the [audit](seo-audit-run.md). Done when delivered and the
   performance-lead has signed it off.

## Days 15 to 45: foundations and the first wins

6. Build the first [keyword map](keyword-research.md) for the money
   clusters only (the five to fifteen that carry revenue). Done when
   each cluster has one target URL.
7. Ship the quick wins in a first [change set](on-page-change-set.md):
   titles and headings on money pages, internal links to them, indexing
   fixes. Done when launched and the review checklist passed.
8. Set up GBP clean-up if the client serves a local area
   ([local](local-seo.md)). Done when name, category, hours and service
   areas are correct and reviews have a reply process.
9. Start rank tracking for the mapped clusters, split by language, and
   build the report skeleton ([report](monitoring-report.md)).

## Days 46 to 90: content, links, proof

10. Brief the first content pieces for clusters without a good page
    ([brief](content-gap-brief.md)); at most three to five pieces a month
    if one writer is available [judgment].
11. Start one link or digital PR initiative that the brand can defend in
    public ([links](link-building.md)).
12. Send the first full `ranking-report` at day 30 and the second at day
    60; at day 90 present results, what was learned, and the next 90
    days. Done when the client has seen the plan and given client
    approval of the effort.

## What to tell the client about timing

Technical fixes can show in crawling within days and in rankings within
weeks; new content and links usually take months to show a stable
effect, and there is no guaranteed date [judgment]. Say this at kickoff
and show a leading-indicator list: indexed pages, impressions on target
clusters, crawl errors, review velocity. Do not promise a ranking.

## Decision points

- If Search Console is empty because the site was never verified, you
  have no history: say so, use analytics landing pages for a baseline,
  and start the 16-month clock now.
- If the site is about to be rebuilt, hold on-page work and run the
  [migration playbook](migration-protection.md) first.
- If the client sells in two languages and only one is built, finish
  the one language properly before opening the second.

## Failure modes

- Starting with content because it is visible, while pages cannot be
  indexed. Detect: impressions flat on new pages after 4 weeks.
- No baseline, so success cannot be shown. Detect: no export in the
  scorecard.
- Client-side edits nobody logged. Detect: unexplained movement and an
  empty change log.

## Effort

About 20 to 30 hours in the first two weeks, then 10 to 15 hours a week
for a mid-size site [judgment].

## Hour-budget plans by spend tier

Plan from the hours the client pays for, not from a checklist. Hours
are the scarce input; work is chosen by revenue order. [judgment]

| Tier | Hours a month | Over 6 months | What it buys |
| --- | --- | --- | --- |
| Micro | 8 to 12 | 48 to 72 | profile, 5 fixes, 4 to 6 pages |
| Small | 16 to 24 | 96 to 144 | above plus links, reviews, reports |
| Mid | 32 to 48 | 192 to 288 | full audit, content, tests |
| Large | 60 or more | 360 or more | programme with owners |

Worked sample, a micro plan of 72 hours (14, 12, 12, 12, 12, 10):

| Month | Hours | Output |
| --- | --- | --- |
| 1 | 14 | baseline, tracked number, profile fixed, 5 fixes briefed |
| 2 | 12 | 5 fixes live, service page 1 written |
| 3 | 12 | service pages 2 and 3, review routine running |
| 4 | 12 | service pages 4 and 5, Arabic versions |
| 5 | 12 | links from real partners, profile posts |
| 6 | 10 | results report, next plan |

Each plan shows the half-budget version (drop links and posts, keep the
profile, fixes and 3 pages) and the double-budget version (add Arabic
research, a second location, a test). Put the hours, the output and the
named date of the report on one page.

## Triage: from 140 issues to 5

A crawl that lists 140 issues is not a plan. Reduce it in four steps.

1. Group by cause: one template or setting often causes 40 rows.
2. Score each group: reach (share of money pages touched, 0 to 3),
   impact on enquiries (0 to 3), effort (1 to 3). Priority is reach
   times impact divided by effort.
3. Cut anything that does not change calls, enquiries or sales:
   missing alt on decorative images, minor length warnings, tag pages
   nobody visits.
4. Keep the top five and state the reason for each cut group, so the
   client sees it was weighed. Typical keep for a small service site:
   phone as text with click to call, title and heading on the main
   pages, one page per service, speed on the main page if poor, and
   profile categories and hours (including the Friday closure).

Say what you did not fix and why. The 135 left are a backlog, not a debt.
