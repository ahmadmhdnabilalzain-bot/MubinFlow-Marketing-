# Python and R recipes for marketing analysis

Use when a spreadsheet cannot hold the data (over about 100,000 rows),
when a step must repeat each month, or when a method needs a model.
Statistics are in [regression](../g7/regression.md); this file is the
tooling.

Decision rule: use a spreadsheet or SQL for sums and joins, Python for
cleaning, modelling and repeatable monthly runs, and R only when a
package exists only there (Robyn). Keep every run as a script with a
fixed seed, never a notebook state that cannot be rerun.

## Method
- Rule: load, check, transform, model, write, in that order, in one
  script. Check row counts and date ranges after every join [S9613].
- Starting point (pandas): `read_csv` with explicit dtypes and
  `parse_dates`; money as integer fils or a decimal, never float sums
  across currencies; `resample("W-SUN")` for weeks that start Monday;
  `groupby(...).agg(...)` with named outputs.
- Starting point (statsmodels): formula API, `fit(cov_type="HC1")` for
  robust errors, then read the interval, not only the p-value [S9614].
- Starting point (R): `tidyverse` for cleaning, `lm` and `sandwich` for
  robust errors; Robyn is the only reason to open R here
  ([MMM run guide](mmm-run-guide.md)).
- Reproduce: pin versions in `requirements.txt`; write the seed and the
  data extract date in the output file header.
- Depart: if a number will be read by the client, finish it in the
  report template and not in a notebook screenshot.

## Recipes
1. Weekly table from daily rows: `df.set_index("date").resample(
   "W-SUN").sum()`; check that the last week is complete before use.
2. Log-log elasticity: `smf.ols("np.log(leads) ~ np.log(spend)", df)
   .fit(cov_type="HC1")`; the slope is the elasticity.
3. Join check: after `merge(..., validate="one_to_one")` pandas raises
   when keys repeat; use `many_to_one` for a lookup.
4. Outliers: median and MAD, not mean and standard deviation
   ([descriptive statistics](../g7/descriptive-statistics.md)).
5. Dates: store UTC, report in Gulf time (UTC+4, no daylight saving).

## Traps
- A float sum of AED line items drifts by fils; round at the end only.
- `merge` without `validate` silently multiplies rows
  ([Looker blends](looker-blends.md) shows the same fault).
- Week start differs between tools: GA4 reports Sunday weeks by
  default; set Monday in code and say so.
- A notebook run out of order gives a number nobody can reproduce.

## Choosing
- Spreadsheet: fits under 100,000 rows, one-off, reader will edit; does
  not fit repeated monthly runs.
- SQL in BigQuery: fits GA4 export and ad-platform tables already
  there; does not fit modelling.
- Python: fits cleaning, models, scheduled runs; does not fit a client
  who must edit the logic.
- R: fits Robyn only; near alternative Python, which lacks Robyn.

## Own run on 2026-12-14
Python 3.13 with pandas 3.0.5 and statsmodels 0.15: 104 invented weekly
rows, true elasticity 0.5; log-log OLS with HC1 returned 0.497 with
interval 0.474 to 0.521, which held the truth. R: not run here (no R in
this environment).

Sources: [S9613], [S9614].
