# Framework: the analytics data model (GA4)

Verified: 2026-12-06. Google states limits per property; re-check before
a client commitment.

## When to use
Before writing a measurement plan, auditing tracking, or explaining why
a GA4 number is lower, higher or missing. Not for platform-side
reporting (see [reporting APIs](reporting-apis.md)).

## The model in six lines
- Everything is an **event** with parameters. A page view, a form
  submit and a purchase are the same kind of record.
- Events are grouped into **sessions** and attributed to a user
  identifier. Reports mix event-, session- and user-scoped fields; a
  field's scope decides what it can be combined with.
- A **key event** is an event the business marks as important, and
  Google Ads conversions can be created from it [S6].
- Parameters appear in reports only after you register them as custom
  dimensions or metrics [S2].
- Standard reports and explorations read different stores: thresholds,
  sampling and retention apply differently (below).
- Raw events can go to BigQuery; the interface is a summary of them.

## Limits that shape a plan (standard property)
- Event name up to 40 characters; 25 parameters per event; parameter
  value up to 100 characters [S1].
- Custom dimensions: 50 event-scoped, 25 user-scoped, 10 item-scoped;
  custom metrics 50 [S2]. Spend them on parameters you will report.
- Key events: 30 per property [S3]. A name over 40 characters cannot be
  reported as a key event [S1].
- Per user per day: 2,000 sessions and 100,000 events [S1].
- Sessions end after 30 minutes of inactivity by default; the timeout
  can be raised up to 7 hours 55 minutes [S5].
- An engaged session lasts over 10 seconds, has a key event, or has at
  least two page or screen views [S5].

## Attribution settings
- Reporting offers three models: data-driven, paid and organic last
  click, and Google paid channels last click [S7]. First click, linear,
  time decay and position-based ended in November 2023 [S10].
- Lookback: acquisition key events 30 days (option 7); all other key
  events 90 days (option 30 or 60) [S10].
- The reporting model changes event-scoped traffic dimensions, not
  session-scoped ones [S10]. Two reports can legitimately disagree on
  source for the same sale. Record the model in the plan.
- Channel grouping is rule-based and case-insensitive; `paid-social`
  as utm_medium reads as Paid Social (it starts with "paid"), `social`
  as Organic Social [S30].

## What hides or reduces data
- **Thresholds.** Demographic and some search-query rows are withheld
  when too few users; you cannot adjust them. Widen the date range
   [S11].
- **Sampling.** Explorations sample above 10 million events per
  query on a standard property [S12]. Standard reports are not
  sampled in the same way; use them for totals.
- **(other) row.** Appears when a table exceeds its row limit;
  secondary dimensions and filters make it likelier [S13]. Daily
  values above about 500 per dimension signal high cardinality [S13].
- **Retention.** Event-level data kept 2 or 14 months, which limits
  explorations and funnels but not standard reports [S15]. Set 14
  months at onboarding; it is not retroactive `[judgment]`.
- **Consent.** Denied users are missing or modelled (see
  [consent effects](consent-and-privacy.md)).

## Identity
- Blended reporting identity combines user ID, device and modelled
  data; observed omits modelling [S26]. User counts shift when you
  switch; never compare user counts across the two.
- Google signals adds signed-in users; the same person may be counted
  more than once across devices [S27].

## Export and API
- BigQuery daily export: up to 1 million events a day on a standard
  property; streaming export has no cap but may have gaps [S16].
  Google signals data is not exported, so BigQuery and the interface
  user counts differ [S11].
- Data API quotas, standard property: 200,000 tokens a day, 40,000 an
  hour, 10 concurrent requests [S17]. A core request returns up to
  250,000 rows [S18].
- Measurement Protocol: 25 events per request; backdating up to 72
  hours [S22]. Use it for server-side outcomes (CRM stage, offline
  sale), not to replay browser events.

## Debugging
- DebugView shows events in real time when debug mode is on via Tag
  Assistant, tag-manager preview or `debug_mode` [S23]. Events do not
  show when analytics consent is denied [S23].
- Cross-domain journeys need the linker parameter to survive redirects
  [S28]. Unwanted referrals (payment gateways) are listed per stream,
  up to 50, and are not retroactive [S29].

## Worked mini-example
Sahaab books by phone and WhatsApp. Plan, with names from the shared
measurement pack's event taxonomy:
`click_whatsapp`, `click_to_call`, `generate_lead`, and a Measurement
Protocol `booking_confirmed` sent when staff mark a CRM stage. Register
`booking_channel` and `service` as event-scoped dimensions (2 of 50).
Mark only `booking_confirmed` and `generate_lead` as key events.
Expected result: the web key events undercount real bookings; the plan
records the ratio observed in a four-week match to the booking log.

## Failure modes
- Marking every click a key event; key events then equal noise.
- Changing the session timeout or attribution model mid-quarter without
  annotating; trends break silently.
- Using an exploration with sampling to quote totals.

## Limits re-read 2026-12-14 [S14101]
The Analytics Help limits page, read today, adds to the list above:
- Distinctly named events: no limit on web data streams; 500 per app
  user on app streams. Automatically collected and enhanced
  measurement events do not count.
- Key events per user per day: 10,000 (the page still calls them
  "conversions" in this row). Events per user per day 100,000, a limit
  for tag or SDK collection; server requests follow other rules.
- Event name 40 characters; a key event over 40 loses its appended
  suffix and is not reported as a key event. Parameter name 40;
  parameter value 100, except `page_title` 300, `page_referrer` 420,
  `page_location` 1,000. Up to 27 item-level custom parameters per
  ecommerce event.
- User properties 25 per property; name 24 characters; value 36;
  User-ID value 256. Limits count the encoded URL length and are the
  same for Arabic and English text, so an Arabic title is not shorter.
Earlier line "Verified 2026-12-06" stays as the first reading; where the
two readings differ, trust the later and note the date in the plan.

## Decision rules
1. **Name before you build.** Write the event name, then count its
   characters; over 40, shorten it before it is a key event. Check the
   key-event list for names that lost the suffix.
2. **Register a parameter only if a report will use it.** Custom
   dimension slots are scarce; a parameter that no question needs
   stays in BigQuery only.
3. **Value over 100 characters** (a long URL in a parameter, an Arabic
   product title): store a short id and join in BigQuery or a sheet.
4. **Which store answers the question.** Totals: standard report.
   Path or funnel: exploration, accepting sampling and the retention
   window. Row-level truth: BigQuery export, accepting that Google
   signals users are not in it [S16].
5. **A number that disagrees with the CRM** is first checked for model
   (attribution), scope (event, session, user), threshold and consent,
   in that order, before any tag is blamed.

## Traps
- Quoting user counts from the interface against BigQuery user counts.
- Treating an event with no parameters registered as "not collected":
  it is collected, just not reportable.
- Reading a "(not set)" row as a tagging fault when the dimension is
  scoped to a different level than the metric.
- Reusing one event name with many parameter values to dodge the
  limit, which makes a parameter high cardinality.

## Choosing
- Standard report: fits totals and trends for a client report; does
  not fit a path question.
- Exploration: fits a one-off question on a short window; does not fit
  a monthly figure that must reconcile, because sampling and
  thresholds can change it.
- BigQuery export: fits row-level audits, joins to the CRM and
  retention beyond 14 months; needs a billing project and cost watch
  ([SQL and BigQuery](sql-and-bigquery.md)); not the first choice for a
  client with no analyst to read it.
- Measurement Protocol: fits an offline or CRM outcome; does not fit
  replaying browser events [S22].
Choose by the question's grain and the reconciliation it must survive,
not by which screen is closest.

Sources: [S1], [S2], [S3], [S16], [S22], [S14101].
