# Playbook: monitoring and the ranking report

Trigger: each order's report, and after a release or update. No login of a
client's is taken and we watch nothing we do not host: the client's team runs
the alerts and weekly checks below and sends the exports. Inputs:
`optimisation-plan`, `measurement-plan`, `qa-report`, the client's Search
Console and analytics exports, public results, change log, `seo-change-set`
decision rules. Output: `ranking-report`
([template](../templates/ranking-report.md)).

Verified: 2026-12-14.

## Setup (once)

1. Define the tracked keyword set from the `keyword-map`: 30 to 150
   terms across clusters and both languages; fix device, country and
   city settings and record them. Done when the settings are in the
   method note.
2. Build the brand regex ([KPIs](../frameworks/kpis-share-of-search.md)).
3. Create the dashboard: clicks, impressions, non-brand split, top
   pages, conversions by landing page, indexed pages, vitals pass rate.
4. Set alerts: a spike in 5xx or 404, the clicks and indexing lines under
   Advanced methods, a manual action
   [judgment]. The client's team or the web-developer sets the alerts
   from your list.

## Weekly, by the client's team (advice; 30 minutes)

1. Check alerts, the page indexing report, Crawl Stats errors if
   available, and manual actions.
2. Check the Search Status Dashboard for any update in progress
   ([update dates](traffic-drop-diagnosis.md)). [S33]
3. Log anything that changed on the site, including the client's edits.

## Report (steps)

1. Take the client's exports for the full calendar month and the same month
   last year; save them. Done when the numbers reconcile with the dashboard.
2. Separate brand and non-brand; separate languages; separate devices
   where the gap matters.
3. Explain each movement over 15 per cent with evidence, or write
   "cause not established" [judgment]. Candidate causes in order: site
   change, tracking change, update, seasonality, competitor, SERP
   feature or AI answer ([zero-click](../frameworks/zero-click-ai.md)).
3b. Fill the Strands table: one measure each for SEO, GEO, AEO, AIO
   and SXO, this month and last, from the sources in
   [GEO](../frameworks/geo-aeo-strategy.md),
   [AEO](../frameworks/answer-engine-optimisation.md),
   [AIO](../frameworks/ai-overviews-ai-mode.md) and
   [SXO](../frameworks/search-experience-sxo.md). A measure not yet
   collected reads "Not known:" and how it will be found.
4. Read changes made live against their decision rules; do not claim an
   effect inside the window.
5. Write the headline: five lines at most; one risk; one decision.
6. Write next month's actions with owners.
7. Pass [pre-handoff](../checklists/pre-handoff.md); the performance-lead
   signs off, then the account-manager prepares it for release to the
   client.

## Decision points

- Rankings rose but clicks did not: check which terms; check SERP
  features; check whether the terms have clicks to give.
- Clicks rose but conversions fell: check intent of the gaining pages
  and tracking changes (consent, tag changes).
- Tracker and Search Console disagree: Search Console is the record for
  clicks and impressions; the tracker shows a fixed-location,
  fixed-device sample of positions.
- Small numbers: for fewer than 200 non-brand clicks a month, report
  rolling 3-month totals and avoid percentage claims on small bases.

## Tone for the client

Lead with outcomes (leads, bookings, orders), then visibility. State
bad news in the first screen with the cause and the plan. No jargon
unexplained.

## Failure modes

- A 20-page tool export. Detect: nobody reads past page 2.
- Reporting positions without clicks. Detect: scorecard has no clicks.
- Changing methodology silently. Detect: the method note is empty.

## Effort

A report for an order 3 to 6 hours; the client's weekly check 30 minutes
[judgment].



## Settings read 2026-12-14

- Search Console: newest data are preliminary and change for some
  hours; the default view is 3 months; report from complete days
  [S14001].
- Page indexing and Crawl Stats are the two alert sources for faults;
  the API cap is 50,000 rows a day per search type [S14000][S14017]
  [S14002].
- Google's AI report gives AI Overview and AI Mode clicks and
  impressions separately; Bing's AI Performance gives citations
  [S14061][S14062].
- Update events and durations come from the ranking-updates page
  [S14014].

## Advanced methods

1. Alert thresholds: 5xx for bots above 2 per cent of requests in an
   hour, indexed share of mapped URLs falling below 90 per cent,
   non-brand clicks down 20 per cent week on week for two weeks running
   with no season; each alert has an owner and a first action.
2. Annotated chart: one chart of non-brand clicks with the change log
   and update windows drawn on it.
3. One-page template: outcome (leads and revenue), visibility range,
   health, what changed, what is next, decisions needed.
4. Variance rule: report a range for any metric that moves less than the
   normal weekly noise; calculate the noise from 12 weeks.
5. Archive: save the exports and the report PDF with the date.
6. Leading-lagging pair: show leading indicators beside outcomes so a
   quiet month still shows progress.

## More Choosing

- Brief: client wants daily data. List alerts for the client's team,
  not daily reports.
- Brief: new client in first 90 days. Add the leading list each report.
- Brief: low-traffic site. Report the 3-month range and impressions, not
  week-on-week clicks.

## Choosing the cadence

- Brief: small client, one language. One report per order; the
  client's team runs the alerts. Why not weekly reports: noise.
- Brief: retailer in a peak season. The client's team checks weekly
  during the window and sets daily indexing and 5xx alerts around a release.
- Brief: after a core update. Wait for the rollout to finish plus a
  week before attributing a change [S17039].
- Brief: executive reader. One page: clicks, non-brand split,
  conversions, what changed, what next
  ([executive](../frameworks/executive-seo-communication.md)).
