# Playbook: monitoring and the ranking report

Trigger: monthly (report), weekly (light monitoring), and after every
release or update. Inputs: `optimisation-plan`, `measurement-plan`, `qa-report`,
Search Console, analytics, rank tracker, change log, `seo-change-set` decision
rules. Output: `ranking-report` ([template](../templates/ranking-report.md)).

## Setup (once)

1. Define the tracked keyword set from the `keyword-map`: 30 to 150
   terms across clusters and both languages; fix device, country and
   city settings and record them. Done when the settings are in the
   method note.
2. Build the brand regex ([KPIs](../frameworks/kpis-share-of-search.md)).
3. Create the dashboard: clicks, impressions, non-brand split, top
   pages, conversions by landing page, indexed pages, vitals pass rate.
4. Set alerts: indexed pages down more than 10 per cent in a week,
   a spike in 5xx or 404, a drop of more than 25 per cent in
   non-brand clicks week on week for two weeks, a manual action
   [judgment].

## Weekly (30 minutes)

1. Check alerts, the page indexing report, Crawl Stats errors if
   available, and manual actions.
2. Check the Search Status Dashboard for any update in progress
   ([update dates](traffic-drop-diagnosis.md)). [S33]
3. Log anything that changed on the site, including the client's edits.

## Monthly report (steps)

1. Pull data for the full calendar month and the same month last year;
   exports saved. Done when the numbers reconcile with the dashboard.
2. Separate brand and non-brand; separate languages; separate devices
   where the gap matters.
3. Explain each movement over 15 per cent with evidence, or write
   "cause not established" [judgment]. Candidate causes in order: site
   change, tracking change, update, seasonality, competitor, SERP
   feature or AI answer ([zero-click](../frameworks/zero-click-ai.md)).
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

Monthly report 3 to 6 hours; weekly monitoring 30 minutes [judgment].


## Choosing the cadence

- Brief: small client, one language. Monthly report, light weekly
  alert check. Why not weekly reports: noise.
- Brief: retailer in a peak season. Weekly during the window, daily
  indexing and 5xx alerts around a release.
- Brief: after a core update. Wait for the rollout to finish plus a
  week before attributing a change [S32].
- Brief: executive reader. One page: clicks, non-brand split,
  conversions, what changed, what next
  ([executive](../frameworks/executive-seo-communication.md)).
