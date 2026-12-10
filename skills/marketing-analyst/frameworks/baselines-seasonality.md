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
4. **Seasonal index:** value for the period divided by the average
   period, from at least three full cycles (below). Needed for
   Daleel's April to September peak.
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
Dates come from the [uae-market](../../uae-market/SKILL.md) pack
(moving calendar); the figures below are forecasts until announced.
- Ramadan and the Eids follow the lunar calendar, so they arrive about
  10 to 11 days earlier each Gregorian year. Ramadan began on 18
  February in 2026 [S53]; the forecast for 2027 is about 8 February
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
  from the federal list [S54][S55].
- Day of week shifts as well: a holiday that falls on a weekend is not
  moved [S55].
- The working week changed on 1 January 2022; the facts are in the
  [working week](../../uae-market/SKILL.md) file of the uae-market pack.
  For trends running through 2021, mark the break and do not read the
  weekday pattern across it; B2B traffic and calls moved with it.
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
Rimal revenue in AED (fictional): March 2026 held the last 19 days of
Ramadan and Eid from 20 March; in 2025 Ramadan ran through the month
(per the client's calendar). Raw March: 232,000 against 212,000,
+9.4%. By event: the 30 Ramadan days of 2026 earned 215,000 (7,167 a
day) against 176,000 for the 29 Ramadan days of 2025 (6,069 a day):
+18.1% per day. The raw figure understated the stronger underlying
result because 2026's March held only 19 Ramadan days and Eid.

## Building a seasonal index in four moves
1. Gather at least three full cycles of the same measure, same
   definition (a tracking change inside the window breaks it).
2. Average the like periods: all Q1s together, all Q2s together.
3. Divide each average by the overall mean of the averages: that is
   the index (1.00 is a normal period).
4. Divide each raw value by its index to seasonally adjust it.
Daleel bookings by quarter over three years, Q1 to Q4: 100, 160, 180,
110; 108, 172, 196, 116; 112, 180, 204, 124. Averages 106.7, 170.7,
193.3, 116.7; overall mean 146.8; indices 0.73, 1.16, 1.32, 0.79. The
latest Q1 (112) and Q2 (180) adjust to about 154 and 155: raw growth of
61% is season, not progress.
Limits: moving holidays (Ramadan, Eids) shift between periods, so
give them their own event factors instead of folding them into a
calendar index. With fewer than three cycles, use a control market or
say the index is not available `[judgment]`.

## Failure modes
- Last year's dates reused for a moving holiday.
- Averaging across a holiday and calling it the normal level.
- Treating the 2022 weekend change as a decline in weekend traffic.
