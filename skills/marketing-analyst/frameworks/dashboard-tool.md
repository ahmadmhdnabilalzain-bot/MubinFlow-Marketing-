# Framework: the dashboard tool (Looker Studio)

Verified: 2026-12-06.

## When to use
Designing or debugging a Looker Studio report. For a one-off analysis
use a sheet; for heavy joins use a warehouse view.

## Connectors and freshness
- Cache defaults differ by connector. Google Analytics refreshes every
  12 hours by default (1, 4 or 12 hours selectable). Google Ads and
  Search Console are fixed at 12 hours. Google Sheets is 15 minutes by
  default (up to 12 hours). Databases offer 1 to 50 minutes or 1 to 12
  hours [S102].
- "12 hours" is therefore not a general default. Quote the connector's
  value when a client asks how fresh a tile is.
- A blend refreshes at the shortest interval of its sources, and a
  viewer can refresh only if the editor allows it, with a one-minute
  cooldown [S102].
- Extracted sources have no freshness setting; an extract holds at most
  100 MB and truncates beyond 750,000 rows [S102][S103].

## Blending limits
- A blend takes up to 5 data sources and joins on equality only; join
  types are inner, left, right, full outer and cross, plus union
   [S101].
- Rule of thumb `[judgment]`: if a blend needs more than three sources,
  or a key you must clean on the fly, prepare one table in a sheet or
  warehouse instead. Blends recompute on every view and fail in ways
  viewers cannot diagnose.
- Blends cannot fix a grain mismatch. Join daily campaign rows to
  daily campaign rows; never join a daily table to a monthly one.

## Calculated fields
- Put ratios in the tool as calculated fields on summed numerators and
  denominators (`SUM(cost)/SUM(bookings)`), never as an average of
  row-level ratios [judgment]. Averaging ratios reverses results on
  aggregation (see [analysis traps](analysis-traps.md)).
- Test each field against a hand calculation on one known day and put
  the check in the metric dictionary.
- Use a parameter or a source field for the target line; hard-coded
  numbers in chart settings are invisible and go stale.

## Scheduled delivery
- Free reports: one schedule per report, once a day at most, up to 50
  recipients per email, and daily recipient quotas of 200 (individual
  account) or 500 (Workspace) [S104].
- Pro raises this to 200 schedules per report with hourly sending and
  no recipient quota [S104].
- The Analyst's schedules go to the Account Manager's address only, not
  the client. See [report automation](../playbooks/report-automation.md).
- A schedule stops when the quota is exceeded and the report cannot
  show progress against the quota [S104]. Keep recipients few.

## Layout and language
- Fix canvas size to the audience: desktop 1200 px wide; check phone
  view for owners who read on mobile `[judgment]`.
- Arabic labels need right-to-left text handling: set direction on the
  element that holds Arabic and its punctuation, and test numbers
  inside Arabic text [S73].
- Contrast: text at 4.5:1 or better against its background [S72].
- Use one colour for "ours" and grey for comparison; use status colours
  only with a rule and a second cue (icon or text) [S72].

## Tableau, QuickSight and other tools
Some clients already own Tableau, QuickSight or Power BI. The agent
cannot build in them. It writes the same page map and metric
dictionary ([dashboard build](../playbooks/dashboard-build.md)), the
data source and grain, the calculated fields in plain formulas and the
phone-first layout; the client's analyst builds it. Judge the result
by the same checks: totals match the table, the date range is one
setting, labels are in Arabic and English, credentials belong to a
service account. Prefer one tool per client `[judgment]`.

## Pitfalls
- Report owned by a staff account: when that person leaves, schedules
  and connectors break. Own client reports from an agency service
  account with named co-owners.
- Credentials: set a data source to owner's credentials only if the
  owner's access is stable; viewer credentials fail for clients.
- Date range control on one page but not another produces mismatched
  totals. Set one default and show it in the header.
- Data blending cell showing zero where the join fails; add a
  "unmapped spend" tile.

## Worked mini-example
Daleel's report blends Google Ads (daily by campaign) and a bookings
sheet (daily by campaign). Both are keyed on `campaign_key`. Cost per
booked job = `SUM(cost)/SUM(booked_jobs)`. Ads is 12 hours stale; the
sheet is 15 minutes. The Ads side is fixed at 12 hours whatever the
blend setting, so the header states "Spend as of 06:00 GST".

## Scheduled report delivery (read 2026-12-14 [S31428])

Google now calls the tool Data Studio; the rules below are on its
page for scheduled delivery.
- Scheduling needs scheduling permission, editor or owner on the
  report. The person who created the schedule is always in the
  recipient list; at most 50 recipient addresses [S31428].
- The sender is the user who last edited the schedule, including by
  toggling Active. Hand a report over and the next person's edit
  changes who it is sent as [S31428].
- Send time follows the creator's operating system time zone and
  cannot be changed inside the tool. A schedule built on a laptop set
  to another zone fires in that zone, not Dubai time [S31428].
- Email carries a PDF, a preview of page one and a link; filters and
  dates use the report's defaults. A removed filter vanishes from
  every schedule [S31428].
- Without the Pro tier: one schedule per report, at most daily, no
  custom subject, no "send now", no Chat or Slack delivery. With Pro:
  up to 200 schedules per report, hourly at most [S31428].
- Email quotas for non-Pro senders: individual accounts 200 a day and
  800 a month; Workspace 500 a day and 3,000 a month; further emails
  are dropped and the account cannot see its progress [S31428].
- Chat delivery: up to 10 users and 10 spaces per schedule, only
  spaces the sender belongs to, only users in the same organisation
  [S31428].
- Scheduled delivery fails on data behind IP-based VPC Service
  Controls access levels unless a workaround is set [S31428].
Check for a monthly client report [judgment]: put the account manager, not the
analyst's personal address, as sender by having them save the
schedule last, and name the zone in the subject line.
