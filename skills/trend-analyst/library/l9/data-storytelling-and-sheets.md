# Data storytelling and spreadsheet analysis for trends

Verified: 2026-12-14

Read before a trend chart goes into a report, and when a series sits
in a sheet. Unit L9 (T4). The report shape is templates/trend-watch;
chart shapes for documents are in the document-shapes pack.

Decision rule: one chart, one message; the title states the finding,
the chart shows the base and the comparison, and the caption names
the source, the date and the limit.

## Chart rules for trend lines

1. Title the finding: "Search for X rose 1.6 times in a week", not
   "Search for X".
2. Time on the horizontal axis; start a count line at zero; start an
   index line at zero too, or label the cut.
3. Show the baseline: a flat reference line or a shaded band of the
   usual range, so the reader sees what "normal" was.
4. Mark events: a label on the day of a post, a holiday, a rival's
   launch.
5. Smooth with care: show the raw points faintly, and the smoothed
   line over them (smoothing as in trend-statistics).
6. No more than 4 lines; label the lines directly.
7. Small bases: show counts, and do not draw a line under the floor
   (noise-and-tiny-base).
8. Index series that start at 100 for the first day are a different
   unit from Google's 0 to 100 scale; label which [S1].
9. Right-to-left: an Arabic report mirrors the layout; numbers and
   Latin terms stay left to right (arabic-editor).
10. Colour: never red against green alone; label each line.

Story shape: the situation (what we saw), the tension (what is
unclear), the evidence (the chart), the call (ride, adapt, watch,
skip), the risk. Trap: a chart with no verdict.

## Spreadsheet method

No paid tool needed; any sheet or script reads CSV.
1. Raw sheet: date, source, term, value, filter, who exported, time
   zone. One row per reading; never edit the raw sheet.
2. Working sheet: formulas for 7-day mean, 28-day mean, ratio and
   EWMA with lambda in one cell (EWMA now = lambda times value plus
   (1 - lambda) times the last EWMA [S9800]).
3. Check sheet: floor test, ratio rule, z-score, same-weekday
   baseline, the verdict text.
4. Log: each change to the term list with the date.
5. Cross-check by script: save the series as JSON and run
   `node skills/trend-analyst/scripts/check-trend-signal.mjs file`;
   the sheet and the script must agree on the verdict.

Own run on 2026-12-14: the same invented series gave the same ratio
(1.44) in a hand calculation and in the script. Not run: a live
spreadsheet product; none was used.

Starting point: one raw sheet and one chart per trend. When to depart:
a series over 1,000 rows; use the script. Trap: pasting Trends charts
as screenshots with no raw data; they cannot be checked.

## Choosing

- Line with baseline band: fits a rising or falling series; does not
  fit a share split. Near alternative: a bar of shares.
- Bar of counts: fits a comparison of five trends or platforms; does
  not fit time. Near alternative: small lines.
- Table: fits exact numbers for the strategist; does not fit a
  client's quick read. Near alternative: one annotated chart.
- Script check: fits a trend with 21 or more days; does not fit a
  one-day event. Near alternative: a labelled eyeball read.
