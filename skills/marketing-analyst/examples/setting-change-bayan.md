# Worked example: Bayan Clinic, bookings after a window change

Client: Bayan Clinic (fictional Sharjah clinic). Figures invented.
Method: "Decision points" in
[measurement method](../playbooks/measurement-method.md) and step 4 of
[anomaly alerts](../playbooks/anomaly-alerts.md).

## The finding
Ads bookings stepped from about 41 a day to about 50 a day from 1
December. On 1 December the conversion window was changed from 7 to 30
days. The Account Manager asks: "did the new landing page work?" The
shape cannot say. Pull the same dates twice.

## Pull 1: do old dates move?
Dates 24 to 30 November, as stored in the report archive on 1 December
(before the change) and pulled again on 10 December. Tolerance: the
platform export row of "Tolerances" in the measurement pack's
data-quality checklist, 0.5 percent, passed as an argument.

    node skills/marketing-analyst/scripts/pull-checks.mjs compare \
      --before archive-1dec.csv --after pull-10dec.csv \
      --tolerance 0.5 --recent 3

    2026-11-24: 41 -> 47, change 6 (14.63 percent)
    2026-11-25: 39 -> 46, change 7 (17.95 percent)
    2026-11-26: 44 -> 50, change 6 (13.64 percent)
    2026-11-27: 40 -> 47, change 7 (17.50 percent)
    2026-11-28: 37 -> 44, change 7 (18.92 percent)
    2026-11-29: 36 -> 42, change 6 (16.67 percent)
    2026-11-30: 42 -> 49, change 7 (16.67 percent)
    largest change: 2026-11-25, 7
    older dates restated: yes
    verdict: restated

Every old date rose, by 6 or 7 a day (about 17 percent). The history
restates: the step is partly the setting, not the page.

## Pull 2: do new dates keep rising?
Dates 3 to 9 December, pulled on 10 December and again on 12
December, same command.

    2026-12-06: 49 -> 49, change 0 (0.00 percent)
    2026-12-07: 51 -> 54, change 3 (5.88 percent)
    2026-12-08: 46 -> 52, change 6 (13.04 percent)
    2026-12-09: 41 -> 49, change 8 (19.51 percent)
    older dates restated: no
    verdict: late attribution

Older dates (3 to 6 December) are unchanged; only the last three rise
as days pass. Under a 30-day window bookings are credited later.

## What we say
"Of the rise from 41 to 50 a day, about 6 to 7 a day (about 17
percent of the old level) is the window change: November, re-pulled,
shows it. The last three days still rise by up to 8 bookings as
late credit arrives, so December's total is not final until the
window has run. We cannot yet say what the landing page added."
Flag November and December as a break: no month-on-month comparison
across the change without the restated November. Next: re-pull
December on 15 January; Marketing Analyst; the page test waits for
the restated series.
