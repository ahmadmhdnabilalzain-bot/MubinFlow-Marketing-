# Tools the Performance Lead operates

Verified: 2026-12-06. You read and decide in these tools; specialists
build in them. Use them to reconcile, to constrain and to audit.

Re-read today: 2026-12-14 [S15711][S15712][S15714][S15717].

## Ad platform reporting

- **Google Ads.** Reports that matter: campaign and search-terms
  reports, impression share and lost share to budget, the
  attribution reports with assisted conversions [S23], the
  Performance Max channel performance report [S22], the bid strategy
  status, change history, and invalid traffic columns [S10].
  Settings to check: conversion actions and goal, attribution model
  (data-driven by default for most actions) [S7], account time zone,
  auto-apply recommendations, brand exclusions and negatives [S8].
  Limits: daily spend up to twice budget, monthly up to 30.4 times
  [S1]. Offline conversions and enhanced conversions for leads are
  moving to the Data Manager API from mid-2026 [S6]. Pitfall:
  Quality Score is a diagnostic, not a KPI [S21].
- **Meta Ads Manager and Events Manager.** Reports: results by
  attribution setting, breakdown by placement and creative,
  frequency, learning status, Events Manager event match and
  deduplication. Daily budgets may overspend up to 75 per cent on a
  day [S2]; the learning phase ends near 50 results in the week
  after a significant edit [S3]. Conversions API accepts website,
  app, offline and CRM events [S24], and messaging events for
  click-to-WhatsApp ads [S11][S12]. Pitfall: default windows include
  1-day view [S13]. Read the ad set; do not assume.
- **Other channels.** LinkedIn Campaign Manager, TikTok Ads Manager
  and marketplace consoles: pull spend, qualified outcomes and
  creative data weekly; the rules in this pack apply unchanged.

## Analytics and CRM

- **Web analytics.** Use it as the neutral counter for sessions and
  conversions with UTM tags; reconcile with the platforms and the
  business ([blended against platform](frameworks/blended-vs-platform.md)).
- **CRM or lead sheet.** The source of truth for lead stages and
  outcomes. Without a CRM, a shared sheet with stage columns and a
  daily owner is the minimum.
- **Call tracking.** Dynamic or fixed numbers per channel, with call
  length and recordings where permitted.
- **Store and finance data.** Delivered orders, refunds, margin.

## What reaches the agent, and what does not

Read from the code on 2026-12-24.

- **Works:** `platform_read` with `google-ads`, when that connector is on
  and the client has signed in. `site_speed` for one page's lab and
  field figures.
- **Search Console:** `packages/connect-google` has a reader. Only the
  search order's month report calls it, and it needs the client's
  `search-console` link and the Google application's secrets; no sign-in
  in the code makes that link yet. No agent tool reads it.
- **GA4 and Tag Manager:** `packages/connect-google` has readers;
  nothing outside the package calls them. No agent tool reads either.
- **CRM:** `packages/connect-crm` reads HubSpot and Zoho contacts and
  deals, writes a lead and reads Klaviyo lists, with a key per client.
  The host does not build it, so no agent and no site form reaches it.
- **Looker Studio:** no connector exists.

So the agent reads what the client or the analyst gives it: platform
exports, the CRM or lead sheet, a dashboard the analyst built from the
agent's spec. It writes the sheet, the formulas and the query or report
spec; a connector runs it,
or the client sends an exported file; the client never runs code. Say this in
the plan. The sheet is in
[lead to revenue](playbooks/lead-to-revenue-reconciliation.md); cohort
value is in [lifetime value](frameworks/ltv-and-payback.md).

## The allocation model (spreadsheet)

One workbook per client with these sheets:

1. **Inputs:** price basis, costs, repeat rate, refusal rate, goal.
2. **Economics:** contribution, break-even ROAS, allowable CPA,
   payback ([unit economics](frameworks/unit-economics.md)).
3. **Channels:** spend, claimed and business-side outcomes, over-claim
   ratio, deflated ROAS, marginal return by step.
4. **Allocation:** envelope, lines, test and reserve, shares check
   that totals equal 100 per cent.
5. **Pacing:** planned daily spend with weights, actual, ratio and
   the action thresholds.
6. **Forecast:** low, base and high from the funnel rates.
7. **Change log:** date and time, author, what, why, expected effect.

Wrong currency or time zone that cannot be changed: add a Rates and
offsets sheet with the dated conversion rate and the hour offset,
apply them in the Channels sheet, and reconcile on whole weeks
([UAE angle](uae.md)).

Pitfalls: pasted values that go stale; mixed VAT bases; platform
dates in a different time zone; formulas hidden in merged cells.

## Alerting

- Platform automated rules and email alerts for spend, zero
  conversions and policy issues; dashboards with the analyst for
  daily pacing; alert to the
  managing-director seat for a stop-loss hit, and the Account
  Manager tells the client in plain words
  ([risk controls](frameworks/risk-controls.md)).
- Check that alerts reach the client's named contact in UAE hours;
  `packages/watch` raises them and records who was told.

## Choosing

- Need to reconcile platform claims with the till: the platform reports
  plus the client's order or CRM export; the over-claim ratio is the
  output. Does not fit: platform numbers alone.
- Need to know why a strategy stalled: bid strategy status first
  (Learning, Limited by inventory, bid limits or budget, misconfigured)
  [S15717]; then the search terms and lost share reports.
- Need to read the brand and non-brand split in Performance Max: channel
  performance and search term reports before any verdict [S15714].
- Need an alert: the platform's own rules for spend, plus the agency's
  spend watch; route to a named person.
- Need attribution for a decision: say which model and window each
  source uses [S15711][S15712]; use one source of truth per decision.

## More traps

- Reading a report before conversions have caught up (lag).
- Using a platform optimisation score as a target.

## What programs can do through APIs

Platform APIs let a program read reports and, with the right
permissions, change budgets and statuses and upload conversions. Use
them for reporting pipelines and conversion uploads; require the
client's release (release level, LEDGER 4a) for budget changes above
the guardrails, and log every API change in the change log. Limits
and versions change; confirm in the platform's developer documentation
before building.

## spend_watch (the agency's own tool)

- Use: set paid campaigns' day rows against what was agreed and get
  the spend alarms. Call it at the start of each working day for live
  paid clients, after any budget or cap change, and before you sign
  a report that states spend.
- Inputs: `client` (the task's client only), `plans` (per campaign: id,
  currency, start and end date, and the total budget, daily cap and
  lifetime cap where set), `rows` (day rows read from the platforms),
  and `open` (the alarms still open, as `kind/subject`, so they are
  not raised twice). Pass the open list every time.
- Reading the answer: `raised` counts new alarms. Each alarm is one of
  `spend-pace`, `spend-daily-cap`, `spend-lifetime-cap`,
  `spend-cost-rise` or `spend-no-conversions`, with the figures and
  thresholds shown. An alarm says a figure is off, not why. No alarm
  means no rule fired on the rows given, not that the account is well.
- Tell the client: use the alarm's own client words and the figures;
  say that we are looking and when the answer comes. Never state a cause
  the rows do not show, and never say spend was stopped.
- Does not: pause, cap or change anything. Any stop or budget change
  is a separate decision, released by the client (release level, LEDGER
  4a) above the guardrails and logged in the change log.
- Pitfall: rows missing for a day or a campaign hide an alarm; list
  which campaigns and days were not read beside the result.
