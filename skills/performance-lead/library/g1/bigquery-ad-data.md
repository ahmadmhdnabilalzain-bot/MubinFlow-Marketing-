# Ad data in BigQuery: transfer, queries, dashboard

Verified: 2026-12-14 (read today: [S18235], [S18236]; the Looker Studio
and third-party connector lines stay [unverified]). Read when ad spend and
results must be joined to
CRM sales, when a client has outgrown platform screens, or when you
specify a dashboard or alert for the analyst to build. The analyst's SQL
craft is in the marketing-analyst pack (`sql-and-bigquery`); GA4 export
is in the measurement pack
([GA4 BigQuery and API](../../../measurement/ga4-bigquery-and-api.md)).
This file is what the performance lead asks for and how to read it.

Map: whether to build it (1); the Google Ads transfer (2); other
platforms (3); six queries (4); what was run here (5); the dashboard
(6); choosing (7).

## 1. Whether to build it

Rule: build a warehouse only when a question cannot be answered from the
platform screens and the CRM sheet: spend by sale (not by lead),
cohorts by first click, several platforms on one page, or alerts that
read all accounts at once.
Starting point: a sheet with stage columns and a daily owner
([tools](../../tools.md)). Move to BigQuery at about AED 30,000 a month in
spend, or two platforms plus a CRM, whichever comes first [judgment].
Depart: a client with one account, one channel and no CRM does not need
it; the cost (set-up time, a query bill, someone to keep it running)
exceeds the use.
Trap: a warehouse nobody owns. Name the client's contact who checks the
transfer daily, or do not build it.

## 2. Google Ads to BigQuery

- The BigQuery Data Transfer Service has a Google Ads connector that
  schedules recurring daily transfers from Google Ads API reports into
  date-partitioned BigQuery tables [S18235]. Read on 2026-12-14, it
  supports reports from Google Ads API v26 [S18235].
- Set-up path (Google Cloud console): create or choose a project with
  billing, enable BigQuery and the Data Transfer API, create a dataset,
  then Data transfers, Create transfer, source Google Ads, enter the
  customer ID (a manager ID pulls the accounts under it), schedule and
  the refresh window [S18235].
- Refresh window: a value from 1 to 30 days; the default is 7. The run
  re-reads that many days, which catches late conversions and cost
  corrections [S18235]. The fastest schedule is once every 24 hours
  [S18235]. Set the refresh window to the longest conversion lag the
  client has ([attribution windows](attribution-windows-consent.md)).
- Backfill: run one for history; how far back is bounded by what the
  source keeps [S18235]. A custom GAQL report without a date segment is
  a match table, snapshotted once a day and not backfilled [S18235].
- Roles: the client owns the Cloud project and billing; the agency has
  BigQuery Data Viewer and Job User on the dataset only, never owner
  [judgment]. The client's Ads administrator authorises the transfer.
- Tables: one set per customer ID; list them with the dataset's
  information schema before writing a query, since names and fields
  follow the connector's report transformation [S18235]. For many client
  accounts under one manager,
  Google advises one manager-level transfer and a backfill over several
  customer-level ones [S18235].
- Money: cost fields are in micros (millionths of the account currency):
  divide by 1,000,000 to read AED.
- Time zone: dates follow the Ads account's zone; the CRM's must match
  (Asia/Dubai) or day totals disagree.
- Cost: storage and queries are billed by Google Cloud; a small
  account's tables are megabytes, so the bill is small; set a query
  cost limit on the project anyway [judgment].
Choosing: the transfer fits any Ads account the client can authorise.
Direct Ads API pulls fit when a client has an engineer and needs hourly
data. Data Manager pushes data the other way (CRM to Ads); it is not a
substitute for the transfer [S5603].
Trap: reading today's row. It is incomplete and often revised for days;
alert and report on complete days.

## 3. Other platforms

- GA4 has a native BigQuery export (measurement pack). It holds events,
  raw and unsampled, with a daily export of up to 1 million events on
  standard properties and a streaming option [S18236].
- Meta, TikTok, Snapchat, LinkedIn: no native free pipe. Options:
  (a) scheduled report exports into Google Sheets or Cloud Storage and
  a load job, free, manual upkeep; (b) an open-source loader such as
  Airbyte run by the client's engineer: pick on licence, upkeep and
  fit, and read the licence of each connector [unverified]; (c) a paid
  connector such as Supermetrics or Funnel: needs the managing-director
  agent's sign-off, since it is a monthly fee.
- Rule: start with (a) for under three accounts; move to (c) only when
  manual loads miss days or take more time than the client can give
  [judgment].
Trap: each platform's columns differ in meaning (impressions, results,
conversions). A common model of date, platform, campaign, spend,
clicks, conversions, conversion value, with the platform's own
definition noted per column, comes before any join.

## 4. Six queries a performance lead asks for

Standard SQL; the constructs below are the same in BigQuery.

Q1 Yesterday's spend and cost per result, by campaign:
```
select campaign_id, stat_date,
  cost_micros/1000000.0 as cost_aed, conversions,
  cost_micros/1000000.0/nullif(conversions,0) as cpa_aed
from campaign_stats
where stat_date=(select max(stat_date) from campaign_stats)
```
Q2 Spend with no results against the last seven days (feeds an alert):
```
with base as (
 select campaign_id, stat_date, cost_micros/1000000.0 as cost,
  conversions,
  avg(conversions) over (partition by campaign_id order by stat_date
   rows between 7 preceding and 1 preceding) as conv_avg7
 from campaign_stats)
select * from base
where stat_date=(select max(stat_date) from campaign_stats)
  and cost>0 and conversions=0 and conv_avg7>=3
```
Q3 Spend to sales by campaign (the CRM table holds the click ID or
campaign and the sale value):
```
select s.campaign_id, s.spend_aed, l.sales, l.revenue_aed,
 l.revenue_aed/nullif(s.spend_aed,0) as roas
from (select campaign_id, sum(cost_micros)/1000000.0 as spend_aed
      from campaign_stats group by 1) s
left join (select campaign_id, count(*) as sales,
      sum(sale_aed) as revenue_aed
      from crm_leads where stage='sold' group by 1) l
 using(campaign_id)
```
Q4 Cost per qualified lead: as Q3 with `stage in ('qualified','sold')`
and the count as the divisor of spend.
Q5 Lag: for each sold lead, `sale_date - click_date` in days, then the
50th, 80th and 95th percentile (windows file).
Q6 Day-of-week baseline: average results by weekday over eight weeks,
the denominator for alerts.
Rules: divide with `nullif`, so a zero never crashes the query; read
complete days; filter by account time zone; name each query for the
decision it serves.

## 5. What was run here

Q1 to Q3 were run in SQLite 3.53 on invented tables (14 days, two
campaigns, 40 CRM rows). Q1 returned cost and a cost per result with
null where results were zero; Q2 returned the one campaign that spent
AED 199 with zero results against a seven-day average of 6.17; Q3
returned the spend, sales and a return on spend of about 11 for the
campaign that closed all ten sales. BigQuery itself was not run (no
project). Run each query on the client's tables and compare against the
platform screen for one day before trusting the rest.

## 6. The dashboard

- Looker Studio is free and reads BigQuery, Sheets and the Ads
  connector. The analyst builds it from your spec ([tools](../../tools.md)).
- Page 1, for the client: spend, results, cost per result, qualified
  leads, sales and return, this month against target, four weeks as a
  line, one sentence the performance lead writes.
- Page 2, for the team: pace against budget, results by campaign with
  seven-day change, search terms or placements to review, alert log.
- Rules: every figure has its window and source in a footnote; a card
  with no figure in the last full day shows "no data", never zero; the
  time zone is stated.
Choosing: a Looker Studio dashboard fits a client who looks weekly; a
scheduled email of the Q1 and Q3 results fits a busy owner who never
opens dashboards; alerts (see [alert rules](alert-rules.md))
fit anything that can lose money in a day.

## 7. Choosing, in one place

One platform, one CRM sheet, under AED 30,000 a month: sheet and platform
screens. Two or more platforms, or a CRM with stages: BigQuery with the
Ads transfer and loaded exports. A client who will not own a Cloud
project: a shared sheet fed by exports, and say what it cannot do (no
joins at scale, no history past the export).
