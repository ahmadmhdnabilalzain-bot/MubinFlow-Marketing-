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

## Limits re-read 2026-12-14 [S14131]
Google's Drive limits page, read today, gives for spreadsheets created
in or converted to Google Sheets: up to 20 million cells or 100 MB;
converting an Excel file removes any cell above 50,000 characters;
Connected Sheets (a sheet over a warehouse table) allows pivots over up
to 200,000 rows and extracts of up to 500,000 rows or 5 million cells
[S14131]. So a raw event export belongs in the warehouse and a pivot
through Connected Sheets, not in a pasted tab. The 20 million cell
figure agrees with the earlier reading.

## Method checks (run)
1. **Cell budget.** Cells = rows x columns. A daily table by campaign
   for 3 clients over 2 years with 12 columns: 3 x 730 x 20 campaigns x
   12 is about 526,000 cells, well inside the limit; a raw event export of
   one million rows by 15 columns is 15 million cells, which is not.
2. **Pivot reproduces the platform total** before any other cut, within
   the tolerance in the shared quality table.
3. **Rates as total over total** by `SUMIFS` ratio, never `AVERAGE` of a
   rate column; test it against a weighted case.
4. **Mapping check cell.** Count of "UNMAPPED" rows and their spend.
5. **Locked ranges** on formulas and a changelog tab with date and who.

## Decision rules
1. Warehouse above about 5 million cells or when a sheet recalculates
   slowly `[judgment]`.
2. Hub-and-spoke, never chained IMPORTRANGE [S108].
3. Inputs, calculations and outputs on separate tabs; inputs in one
   colour.
4. No hard-coded numbers inside formulas; assumptions in labelled cells.
5. A sheet shared with a client is a copy of values, not the working
   file.

## Traps
- Averaging rates across rows.
- Merged cells inside the data, which break pivots.
- A total row inside the data range, doubling a pivot.
- A formula that silently skips text-formatted numbers.
- Arabic text in a lookup key with a hidden space.

## Choosing
- Sheet: fits ad hoc cuts, pacing and small tables for one to three
  clients; a warehouse fits many clients or raw events.
- Connected Sheets: fits a pivot over a big warehouse table for a
  client who lives in Sheets; a dashboard fits repeated views.
- Excel: fits a client who sends Excel files; convert with the 50,000
  character rule in mind.
- Pivot table versus formulas: pivot for exploring, `SUMIFS` for a
  report that must stay fixed.
Choose by size, number of readers and how often it refreshes.

Sources: [S105], [S108], [S14131].
