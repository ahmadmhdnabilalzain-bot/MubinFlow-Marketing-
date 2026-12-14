# Framework: reporting tool limits, AI features and the case check

Verified: 2026-12-14. Google renamed Looker Studio to Data Studio on
16 April 2026 [S37304]; both names are in use. Read this before
you choose how to build or cite a report.

## Limits (read 14 December 2026)

- Blend: up to 5 distinct data sources and up to 5 tables. Joins:
  inner, left, right, full outer, cross; union returns distinct rows
  and drops duplicates [S37303][S39703].
- Extract: up to 100 MB (larger fails with an error) and up to
  750,000 rows (more are truncated) [S37302][S39702].
- Refresh, fixed at 12 hours: Google Ads, Search Console, Campaign
  Manager 360, YouTube Analytics [S37301][S39704].
- Refresh, Google Analytics: 1, 4 or 12 hours; the default is 12
  [S37301].
- Refresh, BigQuery, Redshift, Spanner: every 1 to 50 minutes or 1 to
  12 hours [S37301].
- A blend refreshes at the shortest interval of its sources;
  extracted sources have no freshness setting [S37301].
- GA4 charts are subject to the GA4 Data API quotas; the report's
  token-usage dialog shows use per chart [S37300].
- Charts per page, data sources per report, pages per report: no
  number on Google's pages read [S37300]. GA4's own dashboard (not
  Looker Studio) is capped: 15 cards per dashboard on a standard
  property, 30 on a premium one; no API support, segments or
  card-level comparisons [S40700]. More limits for GA4 reports and
  explorations: [event limits](../../measurement/event-limits.md),
  "Read again on 2026-12-14".

## What is not published

- Google's pages give no cap on charts per page, data sources per
  report or pages per report. Third-party articles quote figures that
  conflict (30 and 50 charts); none is a primary source. Never quote
  one to a client. Write "not published by Google" and apply the rule
  in step 3.
- Google advises fewer charts per page to cut GA4 quota use and
  recommends owner's credentials and one shared data source so viewers
  share cached data [S37300].

## Checks for a report build

1. **Quote freshness per connector** from the table, not "12 hours".
2. **Count blend sources.** More than three, or a key cleaned on the
   fly: build one table upstream.
3. **Page weight.** Start with at most 10 charts per page `[judgment]`.
   If a GA4 chart shows a quota error, cut charts, move the source to
   owner's credentials and merge duplicate GA4 sources [S37300].
4. **Extract rows.** Over 750,000 rows the extract truncates: filter
   at the source and count rows before sharing.

## AI report features: dates for a report footnote

Write the feature, date and source whenever a report cites one. A
feature is a lead, never evidence: confirm any figure it gives
against the table.

- GA4 Generated insights, 2 April 2025: plain-language summaries of
  fluctuations in detailed reports [S37305].
- GA4 Analytics Advisor, 12 December 2025: Gemini-powered agentic
  assistant in the GA4 interface; insights, charts, diagnosing drops
  and spikes, how-to help [S37305].
- Data Studio rebrand, 16 April 2026: Gemini in Looker became Gemini
  in Data Studio [S37304].
- Conversational Analytics new experience (preview), 16 April 2026:
  open to all Data Studio users; no longer needs Gemini in Data
  Studio [S37304].
- Conversational Analytics multi-region BigQuery agents, 1 June 2026
  [S37304].
- Conversational Analytics generally available, 30 July 2026; agents
  can be filtered by Cloud project [S37304].

Availability by language or account type was not on the pages read;
write "availability not confirmed" rather than guess.

Start dates of the Search Console AI-feature report and filter, with
the help-page date: [Search Console
API](../../google-data/search-console-api.md) (the `generativeAi` scope).
Quote that file's date; do not copy it.

## Facts held in the shared packs (link, do not copy)

- Imported events failing or passing checks (validation messages and
  the processing metrics after an upload): [offline events to
  GA4](../../measurement/offline-events-to-ga4.md), "Limits and
  validation", and [import and
  de-duplication](../../measurement/ga4-import-and-dedup.md).
- A row that cannot be attributed (the imported value as GA4
  spells it): the same two files, "Labels". Quote it as that file
  spells it.
- Dashboard card limits: GA4 dashboard 15 cards (standard) or 30
  (premium) [S40700], above; Looker Studio has no published cap.
  Other GA4 limits: [event limits](../../measurement/event-limits.md).
- The number GA4 shows after an upload: "% imported" and "Match
  rate" (cost, item, custom event data); user and event imports show
  neither [S40701]; table in [import and
  de-duplication](../../measurement/ga4-import-and-dedup.md), "After
  an upload". Say which import, then quote the label as written.

## Campaign case check: a finding in its own right

Run it on every weekly analysis and every monthly report, before
any comparison of campaigns, sources or mediums, and write its
result into the report as its own finding, even when nothing is
split ("Case check run: no split rows"). It is never a footnote.
Parameter values are case sensitive [S39700]: `Facebook` and
`facebook` are two rows. Method and normalisation rule:
[UTM convention](../../measurement/utm-convention.md) and [UTM
case](../../measurement/utm-case-normalisation.md); data imports,
de-duplication and attribution windows: the G1 files in
[measurement](../../measurement/SKILL.md) and [GA4 BigQuery and
API](../../measurement/ga4-bigquery-and-api.md); Meta insights
limits: [platform-specs API limits](../../platform-specs/api-limits.md).

1. Export campaign, source and medium with sessions, spend and the
   outcome (purchases, leads) for the report window.
2. Make a key column: lowercase, trim spaces, one separator.
3. Group by the key. Any key with two or more raw spellings is a
   split row.
4. Sum the split rows and compare against the raw totals; each total
   must not change.
5. Write the finding: the raw spellings, the merged row, the metric
   that changes (cost per outcome, outcome count, rank) and the
   decision it changes. Report on the merged key; list the raw
   spellings in the appendix and send the fix (lowercase links) to
   the owner of the tags.
6. If no key splits, write the one-line "run, no split rows" result.

### Worked case (illustrative figures)

Raw rows for medium `cpc`: `Spring_Sale` 1,200 sessions, AED 3,000;
`spring_sale` 2,800 sessions, AED 7,000. Read as they stand,
`Spring_Sale` looks like a small campaign at AED 2.50 a session.
Merged key `spring_sale`: 4,000 sessions, AED 10,000, AED 2.50 a
session. The cost per session is the same here; the lost ground is
the conversion count if only one row carries the purchases. If
`spring_sale` holds all 60 purchases, raw cost per purchase reads AED
116.67 on one row and undefined on the other; merged it is AED 166.67.
The first figure would have led to a wrong budget move.

Finding as written: "Split campaign rows: `Spring_Sale` and
`spring_sale` are one campaign. Merged: 4,000 sessions, AED 10,000,
60 purchases, AED 166.67 a purchase (the raw row read AED 116.67).
Effect: the budget move proposed on the raw row is withdrawn. Fix:
lowercase links; owner: tag owner; date: next release. Old rows stay
split for this period."

## Users are not additive

Total users is "the number of unique users who triggered any event
in the specified date range" [S39701]. A user seen on two days, or
in two rows (two campaigns, two channels), is one user in the
range total and two in the sum of rows.

1. Find every user figure that was built by adding rows or days
   (weekly users from seven daily users; users for a channel list
   from the rows). If one exists, it is not a user count.
2. Re-query the user count for the whole window with the dimension
   removed (or the one dimension value alone), and use that figure.
3. Sessions, events, spend and revenue may be summed across rows
   and days; users, new users and active users may not.
4. Where only rows exist, label the sum "sum of daily users, not
   unique users" and give no per-user rate from it.
5. After any change of window, re-run the query; never scale a
   shorter window's users.

Worked case (illustrative): a clinic's site has 3 channel rows with
users 5,200, 3,100 and 1,900. The sum is 10,200. The whole-window
query reports 8,400 total users, because 1,800 people arrived through
more than one channel. Revenue AED 84,000 gives AED 10.00 a user on
the right count, not AED 8.24 on the sum, which understates the
value of each user by 18%.

## Business Profile performance: the metrics Google shows

Read 2026-12-14 on Google's help page [S40702]. The performance
view lists 12 metrics; only those that apply to the business appear:
Interactions (summary of all interactions), Searches (search terms;
updated at the start of each month, up to five days to show),
Views (people viewing the profile on Search and Maps; unique, once a
day), Directions, Calls (taps on the call button; needs a phone
number), Website clicks, Messages (different conversations),
Bookings (needs a booking provider), Booking clicks (hotels only),
Products, Menus (per user per day) and Offers.

- Report only the metrics the client's view shows; never fill a
  missing one with zero. Name each as above. API names (`CALL_CLICKS`
  and so on): [reporting APIs](reporting-apis.md).
- Views are people, counted once a day, so they sit below the profile
  and email notification counts [S40702].
