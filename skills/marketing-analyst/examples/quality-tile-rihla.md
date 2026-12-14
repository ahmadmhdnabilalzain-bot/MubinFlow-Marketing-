# Worked example: Rihla Car Rental, the data-quality tile

Client: Rihla Car Rental (fictional Abu Dhabi car-rental firm).
Figures invented. Method: step 7 of
[dashboard build](../playbooks/dashboard-build.md); template section
"Quality rules" in
[performance dashboard](../templates/performance-dashboard.md).
Limits are read from section "Tolerances" of the measurement pack's
data-quality checklist and passed to the script as arguments.

## The tile (one reconciliation line with bands per pair)
| Line | Gap | Green | Amber | Red | Band |
|---|---|---|---|---|---|
| Bookings: analytics, system | -4.6% | to 15% | none | over 15% | green |
| Value: analytics, system | 5.0% | to 2% | none | over 2% | red |
| Spend: platform, invoice | 0.5% | to 2% | to 5% | over 5% | green |
- Rows with one limit in the table have green and red only; the
  missing second limit is raised with the lead, not invented.
- Revenue basis: shown without VAT (5 percent), on every tile.
- Maturity: 4.2% of the month's bookings still open; plan range 0 to
  6%; the month is marked "maturing".
- Freshness: pulled 03:05 Gulf time, 13 December.

## The test list, one case per rule
Each case: trigger, expected result, script. `P` is
`node skills/marketing-analyst/scripts/pull-checks.mjs`.
1. **Cancellation window.** Trigger: bookings pulled on the day and
   again once the 24-hour free cancellation has passed. Expected:
   dates older than two days unchanged. Script: `P compare --before
   day0.csv --after day3.csv --tolerance 0.5 --recent 2`; verdict must
   not be "restated".
2. **Restated history.** Trigger: any setting or connector change.
   Expected: no older date moves. Script: the same `compare`; a
   "restated" verdict turns the tile red and flags the month a break.
3. **Analytics against orders.** Trigger: daily refresh. Expected:
   within 15%. Script: `P band --a 1240 --b 1300 --green 15 --amber 15`
   prints `band: green`.
4. **VAT basis.** Trigger: a figure on a different basis reaches the
   tile. Expected: gap under 2% on one basis. Script: `P band --a 1050
   --b 1000 --green 2 --amber 2` prints `band: red` (a 5% gap is VAT).
5. **New users against first bookings.** Trigger: refresh. Expected:
   first bookings never above new users in the same period. Script:
   `P dup-ratio --platform 352 --orders 340 --amber 1 --red 1`, with
   first bookings as platform; `level: red` is a fault.
6. **Pull time against the Gulf day.** Trigger: the pull runs at
   22:00 UTC, which is 02:00 the next Gulf day. Expected: a date
   pulled before and after midnight Gulf is identical. Script:
   `P compare` on the two pulls; any change is a day cut in the
   wrong time zone.
7. **Duplicate bookings.** Trigger: a tag or form change. Expected:
   web booking events at most 1.3 times system bookings. Script: `P
   dup-ratio --platform 412 --orders 380 --amber 1.3 --red 1.5`
   prints 1.08 and `level: green`.
8. **Maturity flag clears on the first old-enough day.** Trigger: the
   day the period ends plus the 28-day lag. Expected: open share 0
   and the flag off; the day before, the flag stays on. Script: `P
   band --gap 0 --green 0 --amber 6` prints `green`; `--gap 4.2`
   prints `amber`, flag on.
Done: every rule has a case, and none needs a person to read it.
