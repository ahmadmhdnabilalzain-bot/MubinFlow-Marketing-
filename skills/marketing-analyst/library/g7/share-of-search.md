# Share of search

Use to track brand strength against rivals from search interest, as a
lead indicator of market share, and to test whether brand work moved
anything. Brand tracking is in
[brand measurement](../../frameworks/brand-measurement.md).

Decision rule: fix the query set and the market before you look at the
numbers; report a three-month smoothed share; read it as a lead
indicator for share, never as share itself.

## Method
- Rule: share of search = brand queries over the sum of brand queries of
  the named competitive set, same geography, same period.
- Query set: for each brand, the brand name, common misspellings and the
  Arabic spelling; exclude generic words that happen to match. Freeze
  the list and version it. UAE users search in both Arabic and English.
- Source: Google Trends gives an anonymised, normalised sample on a
  0 to 100 scale; values depend on the set compared and are not counts
  [S6212]. Use Trends for direction; use Keyword Planner volumes for
  ratios; the client's account holder exports them.
- On Trends: compare all brands in one query set (up to five) so values
  share a scale; export weekly; compute shares from the indexed values.
- Lag: brand search tends to lead sales; compare with sales at 0 to 12
  week lags and report the best lag with its correlation and sample.

## Traps
- Comparing values pulled in different sessions: Trends rescales; pull
  once per set.
- A brand name that is also a word or a place.
- Reading a news spike as brand health; use a rolling 12-week median.
- Tiny volumes: below a few hundred a week the series is noise.

## Choosing
- Share of search: fits consumer brands with searchable names in a clear
  competitive set; does not fit a generic name, or B2B with tiny volume.
- Brand survey tracker: fits when consideration must be asked.
- Branded clicks in Search Console: a first-party cross-check
  ([organic analytics](organic-analytics.md)).

## Worked figures
Invented volumes: A 5,400, B 3,100, C 1,500 monthly brand queries give
shares 54.0, 31.0 and 15.0 percent (computed 2026-12-13). A move of 3
points a month needs 3 months before it is called a trend.

Sources: [S6212], [S6218].
