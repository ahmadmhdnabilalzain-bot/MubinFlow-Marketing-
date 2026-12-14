# Framework: reporting tool limits, AI features and the case check

Verified: 2026-12-14. Google renamed Looker Studio to Data Studio on
16 April 2026 [S37304]; both names are in use. Read this before
you choose how to build or cite a report.

## Limits (read 14 December 2026)

- Blend: up to 5 distinct data sources and up to 5 tables. Joins:
  inner, left, right, full outer, cross; union returns distinct rows
  and drops duplicates [S37303].
- Extract: up to 100 MB (larger fails with an error) and up to
  750,000 rows (more are truncated) [S37302].
- Refresh, fixed at 12 hours: Google Ads, Search Console, Campaign
  Manager 360, YouTube Analytics [S37301].
- Refresh, Google Analytics: 1, 4 or 12 hours; the default is 12
  [S37301].
- Refresh, BigQuery, Redshift, Spanner: every 1 to 50 minutes or 1 to
  12 hours [S37301].
- A blend refreshes at the shortest interval of its sources;
  extracted sources have no freshness setting [S37301].
- GA4 charts are subject to the GA4 Data API quotas; the report's
  token-usage dialog shows use per chart [S37300].
- Charts per page, data sources per report, pages per report: no
  number on Google's pages read [S37300].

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

## Campaign case check

Run before any comparison of campaigns, sources or mediums. Method
and normalisation rule:
[UTM convention](../../measurement/utm-convention.md)
(UTM values are case sensitive, so `Facebook` and `facebook` are two
rows); data imports, de-duplication and attribution windows:
the G1 files in [measurement](../../measurement/SKILL.md) and
[GA4 BigQuery and API](../../measurement/ga4-bigquery-and-api.md);
Meta insights limits:
[platform-specs API limits](../../platform-specs/api-limits.md).

1. Export campaign, source and medium with sessions and spend.
2. Make a key column: lowercase, trim spaces, one separator.
3. Group by the key. Any key with two or more raw spellings is a
   split row.
4. Sum the split rows and compare against the raw totals; the total
   must not change.
5. Report on the merged key; list the raw spellings in the appendix
   and send the fix (lowercase links) to the owner of the tags.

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
