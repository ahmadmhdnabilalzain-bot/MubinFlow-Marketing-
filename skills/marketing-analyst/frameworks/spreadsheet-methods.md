# Framework: spreadsheet methods worth knowing

Verified: 2026-12-06 (limits only).

## When to use
The analysis runs in Sheets or Excel: ad hoc cuts, reconciliation,
pacing, small forecasts, the prepared table behind a dashboard.

## Limits to design around
- Google Sheets holds 20 million cells per spreadsheet since September
  2026 [S105]. A daily table by campaign for 3 clients over 2 years
  fits easily; a raw event export does not. Move to a warehouse when a
  sheet passes about 5 million cells or recalculates slowly
  `[judgment]`.
- IMPORTRANGE receives up to 10 MB per request, needs per-source
  permission and slows in long chains [S108]. Pull from one hub sheet;
  do not chain.

## Methods
1. **Tidy table first.** One row per date and campaign, one column per
   metric, no merged cells, no totals rows inside the data. Pivot from
   it. Done when a pivot reproduces the platform totals.
2. **Lookups.** Use `XLOOKUP` or `INDEX/MATCH` against a mapping tab
   (campaign key to channel, funnel stage, language). Unmapped rows
   show "UNMAPPED" and are counted in a check cell.
3. **Conditional totals.** `SUMIFS`, `COUNTIFS`, `AVERAGEIFS` for cuts;
   `SUMPRODUCT` for weighted rates. Compute rates as total over total.
4. **Week and month keys.** Add `week_start` (`=A2-WEEKDAY(A2,3)` for
   Monday start) and `month`. Decide the week start once, with the
   client; the working-week facts are in the uae-market pack
   ([working week](../../uae-market/SKILL.md)).
5. **Same-day comparison.** Build a calendar tab with day type
   (weekday, Friday, weekend, holiday, Ramadan, Eid) and join it to the
   data; compare like day types.
6. **Moving averages.** `AVERAGE` over seven rows removes weekday
   pattern; 28 rows for trend.
7. **Variance bridge.** Column per driver (traffic, rate, value) with
   the change attributed; the sum must equal the total change.
8. **Forecast.** `FORECAST.LINEAR` for trend only; use a seasonal
   index from last cycle for seasonal business; show ranges.
9. **Check cells.** Spend total vs platform, rows vs expected days,
   duplicates (`COUNTIFS` > 1), negative values, dates in the future.
   All visible at the top in green or red.
10. **Protect and version.** Lock formula ranges; name the file with the
    date; keep the raw tab untouched.

## Pitfalls
- Dates as text from exports, and day-month order swapped. Test with
  a date after the 12th.
- Arabic numerals or Arabic-Indic digits in exports break number
  parsing; convert with a clean step.
- Currency columns mixed (AED and USD) in one total.
- Excel's 1,048,576-row cap truncates exports silently.
- Percentages stored as whole numbers in one column and fractions in
  another.

## Worked mini-example
Tharwa's lead sheet: 85 rows a month (date, source, company,
turnover band, call booked yes/no). Qualified lead =
`COUNTIFS(turnover,">=3000000",call,"yes")`. Cost per qualified lead
= spend over that count, with AED 900 as the red threshold. A second
tab keeps the 30 to 60 day cohort view: leads by creation month
against proposals reached.
