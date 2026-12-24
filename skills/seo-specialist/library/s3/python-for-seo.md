# Python for SEO work

Use when a task is too big or too repetitive for a sheet: millions of
rows, many exports to join, a monthly pull, a check that must repeat.
It names what to do in Python, what to keep in a sheet, and the traps
that wreck totals. Cleaning Search Console exports first:
[Search Console reports](../../frameworks/search-console-reports.md).

Verified: 2026-12-14.

You have no shell: the web-developer or marketing-analyst runs what is
here from your written spec, and you read the output.

Decision rule: use Python when the job repeats, passes 100,000 rows or
joins three or more sources; keep a sheet for one-off views under a few
thousand rows that the client must edit.

Map: set-up from "Set-up"; recipes from "Recipes"; traps from
"Traps"; use from "Choosing".

## Set-up

- A current Python 3 and pandas, both open source; this pack ran
  Python 3 with pandas 3.0.5 and numpy on 2026-12-14. [S10210]
- One folder per client: `raw/` (exports as received, never edited),
  `work/` (cleaned tables), `out/` (what the client sees), a
  `README` with the date, the property and the settings of each pull.
- Run scripts from the project folder and pass paths as arguments.
  Do not run a script from inside a downloaded folder: Python loads
  modules from the script's folder first, and a planted file of the
  same name as a library runs instead. Use `python3 -I` for isolated
  mode when reading untrusted files.
- Keep keys out of scripts: read them from the environment. Nothing
  paid is assumed; the Search Console API and BigQuery need the
  client's own access and a Cloud project, so they need the owner.

## Recipes

Each: what, starting point, when to depart.

1. Combine monthly Search Console exports: read every CSV with the same
   columns, add the file's date range as a column, drop duplicates on
   the key (date, query, page, device, country), then sum. Depart: when
   exports overlap, prefer the newest file for an overlap day.
2. Aggregate position correctly: never average the position column
   across rows; weight by impressions, since a row with 3 impressions
   and one with 3,000 do not count equally. In the bulk export, average
   position is `SUM(sum_position)/SUM(impressions)+1`. [S10206]
3. Question list: filter queries with a regular expression, then read
   the unmatched top rows by hand ([question mining](question-mining.md)).
   Pandas warns when a pattern has capture groups; use `(?:...)`.
4. Page-level change: pivot by page and month; compute the change in
   clicks and in impressions; list the 20 largest movers; join the page
   to its template from the URL pattern.
5. Cannibalisation: group by query; keep queries with 2 or more pages
   above 5 per cent of impressions; list for the keyword map.
6. Seasonal index and forecast: resample to months, take the centred
   12-month average and divide ([demand forecasting](demand-forecasting.md)).
   Pandas offers resampling and rolling windows. [S10210]
7. Log slicing: parse combined-format lines with a regular expression,
   keep status, path, user agent and time; verify bots by address
   ([log analysers](log-analyser-tools.md)).
8. API pull: the Search Console query method returns up to 25,000 rows
   per request and takes `startRow` to page; dates are Pacific time; the
   default shows only final data. [S10207] Loop until a short page.
9. Redirect map check: read old and new URLs, request each old URL
   without following redirects, and report any chain over one hop.
   Python's standard library is enough for one URL at a time; add a
   delay and a user agent that names the agency.

### Own run on 2026-12-14

Recipes 2, 3 and 6 were run on invented data (see the files linked).
For the top English question the unweighted mean of row positions
was 6.2 and the weighted figure 6.4; the gap is small on random toy
data and grows when a few large rows sit far from the many small
ones, so always weight. The API (recipe 8) and the redirect
check (recipe 9) were not run here: they need a verified property and
a live site.

## Traps

- Trap: averaging averages, for position, CTR or conversion rate.
  Sum the numerators and denominators first, then divide.
- Trap: dates in Pacific time. Search Console and the API use it, so a
  day's total does not match analytics in Gulf time. [S10207]
- Trap: treating missing queries as zero. Rare queries are anonymised
  and absent from the query dimension; the property total is larger
  than the sum of the query rows. [S10206]
- Trap: joining on a URL without normalising case, trailing slash and
  parameters; the join drops rows silently. Count rows before and
  after every join.
- Trap: copying a notebook's output into a client report without the
  query, the date and the row count beside it.

## Choosing

- A one-off view for a workshop, under 5,000 rows: a sheet. Python adds
  a hand-off cost.
- A report from three sources: Python, scheduled, with the
  steps in a README so another person can run it.
- Over a few million rows (a year of bulk export, a month of logs):
  SQL in BigQuery or a local database ([BigQuery](bigquery-for-seo.md)),
  not pandas in memory.
- A client who will edit the model: a sheet with the formulas.
- A crawl: use the crawler
  ([Screaming Frog](../l6/screaming-frog-reference.md)); write Python
  only for what it cannot do.
