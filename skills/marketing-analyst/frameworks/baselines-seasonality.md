# Framework: baselines, seasonality and holiday-shifted comparisons

Verified: 2026-12-06 (dates).

## When to use
Any "up or down" statement, any forecast and any year-on-year view.

## Choosing the baseline
1. **Prior period** (week on week): fast, but contaminated by the last
   week's own noise. Use for operations.
2. **Trailing mean** (last four same-length periods): steadier; the
   default weekly baseline.
3. **Same period last year:** only when the calendar aligns (below).
4. **Seasonal index:** value for the week divided by the annual weekly
   average, from at least 12 months of data. Needed for Daleel's
   April to September peak.
5. **Control group:** an unaffected market or product line; best when
   an event distorts everything.

## Rules
- Compare the same weekdays and the same number of days. A month with
  five Fridays is not a month with four.
- Compare day types: weekday, Friday, weekend, holiday.
- State the baseline in every table header.
- Do not use a baseline period that contains a campaign launch, outage
  or tracking change without marking it.

## The UAE calendar problem
- Ramadan and the Eids follow the lunar calendar, so they arrive about
  10 to 11 days earlier each Gregorian year. Ramadan began on 18
  February in 2026 [unverified]; the forecast for 2027 is about 8 February
   [S53]. Eid al-Fitr began on 20 March in 2026 [S51]; Eid al-Adha fell
  on 27 May in 2026 [unverified] and is forecast for 16 or 17 May in
  2027 [S53].
- Holiday dates depend on moon sighting, so plan on the forecast and
  confirm on announcement [S53].
- Align by event, not by date: compare "Ramadan week 2, 2026" with
  "Ramadan week 2, 2025", whatever their calendar dates.
- Build a holiday calendar tab with the observed days each year.
  Public holiday rules (Eid al-Fitr 1 to 3 Shawwal, Arafah, Eid
  al-Adha 10 to 12 Dhu al-Hijjah, National Day 2 and 3 December) come
  from the federal list [S54][unverified].
- Day of week shifts as well: a holiday that falls on a weekend is not
  moved [unverified].
- The working week changed on 1 January 2022: federal and Dubai
  government moved to Monday to Thursday plus a Friday half day, with a
  Saturday and Sunday weekend [S45]. For trends running through 2021,
  mark the break and do not read the weekday pattern across it; B2B
  traffic and calls moved with it. Private-sector firms may differ
  [unverified].
- Other drivers to log `[judgment]`: school terms, summer travel (June to August
  residents leave), Dubai Shopping Festival, White Friday and National
  Day sales, and heat peaks for Daleel.

## Procedure for a holiday-shifted comparison
1. List holiday windows in both periods, by event.
2. Split each period into pre, during and post windows.
3. Compare window to window with equal length.
4. Report the all-days figure only as secondary, flagged as unadjusted.
5. If less than a year of history exists, use a control market or say
   the comparison is not available.

## Worked mini-example
Rimal revenue in AED: March 2026 held Eid (from 20 March) and the end
of Ramadan; March 2025 held Ramadan throughout. Raw growth is +9%.
By event: Ramadan weeks 2 to 4 2025 against Ramadan weeks 1 to 4 2026,
and the two Eid gifting weeks, give +17% on the matched windows. The
raw figure understated a stronger underlying result.

## Failure modes
- Last year's dates reused for a moving holiday.
- Averaging across a holiday and calling it the normal level.
- Treating the 2022 weekend change as a decline in weekend traffic.
