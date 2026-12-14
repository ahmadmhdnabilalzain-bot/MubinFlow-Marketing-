# Dashboards that get read: chart choice and Looker Studio build

Verified: 2026-12-14. Read before building or approving a client
dashboard. Google's docs now call the product Data Studio; the
older name Looker Studio is still used by clients [S11347].

## Rules

1. One question per page. A board page answers "are we on plan";
   a channel page answers "where is money working"; a diagnosis page
   serves the specialist. Do not mix audiences on one page.
2. Top row [judgment]: the three numbers the client signed (for example
   qualified leads, cost per qualified lead, share of budget used),
   each with target and change on the prior period.
3. Charts by question: change over time is a line; compare channels
   is a sorted bar; share is a stacked bar only for two or three
   parts; a table for exact values; no pie with more than four
   slices; no dual axes with different units. A target is a line,
   not a colour.
4. Colour: one colour for "ours", one for target; red and green only
   when both mean the same to every viewer; add a symbol.
5. Arabic and English: mirror the layout for Arabic readers, and use
   Western digits consistently; check the number format and the
   AED symbol on a phone.
6. Dates: show the data's last refresh, the time zone (UTC+4) and
   the window; flag a partial week.

## Build steps (Looker Studio)

1. Connect the data sources: Google Ads, GA4, Search Console and a
   BigQuery view for platform data from other sources
   ([BigQuery ad data][bq]).
2. Blend only when needed: up to five sources per blend, and rows
   are grouped and aggregated before joining, so identical rows
   collapse unless the blend has a unique key [S11347]. Add the date
   and campaign id as join keys and check totals against the
   platform.
3. Create calculated fields once, in the source, not on each chart.
4. Add date range and channel controls; set a default of the last
   complete 28 days.
5. Share by view access to named people; no public link for a client
   with customer data.
6. Tie out: totals equal the platform's own totals for the same
   window within the rounding rule in the [tie-out][tie] checklist.

## Trap and depart

Trap: a blend that double-counts because a join key repeats.
Depart: a client who wants a live wall board with data under an
hour old (Looker Studio refresh is not real time for all
connectors; say so and offer a daily page). Needs the owner: paid
connector tools (Supermetrics, Funnel).

## Choosing

- Monthly board pack. Fits: a PDF export of a three-number page.
  Does not fit: a live dashboard nobody opens. Near alternative: a
  slide deck: stale, no drill-down.
- Weekly channel review with the specialist. Fits: a Looker Studio
  page with controls. Does not fit: spreadsheet screenshots.
  Near alternative: a notebook: powerful, not for the client.

[bq]: ../g1/bigquery-ad-data.md
[tie]: ../../checklists/tie-out.md
