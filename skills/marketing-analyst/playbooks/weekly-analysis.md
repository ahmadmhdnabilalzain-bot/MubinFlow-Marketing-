# Playbook: analyse the week

## Trigger
Every week, on the day the plan sets (usually Monday morning GST after
weekend data lands), and on request from the Performance Lead.

## Inputs
The clean table, `measurement-plan` targets, last week's
`performance-report`, `publishing-log`, `engagement-log`,
`paid-media-plan`, `paid-report`,
`ranking-report`, `social-report` and `lifecycle-report` from the
channel roles, `task-log` from the Project Manager, any
change log (budget, creative, site, tracking) built from `task-log`
state-change dates.

## Steps
1. **Check data health first.** Run the daily-use tests in
   [data quality checks](../frameworks/data-quality-checks.md). Done
   when all pass or each failure is a caveat.
1a. **Run the case check every week.** Run the [campaign case
   check](../frameworks/reporting-tool-limits.md) and write it as a
   finding of its own, or "run, no split rows". Then run the [users
   are not additive](../frameworks/reporting-tool-limits.md) check on
   every user figure. Done when both results are in the report.
2. **Fix the comparison.** Week against the prior week, the same week
   last year if holidays align, and the four-week mean (a stopgap for
   control limits; widen to eight weeks once they exist). Use
   [baselines and seasonality](../frameworks/baselines-seasonality.md).
   Done when the basis is written in the header.
3. **Fill the scorecard.** Status per KPI via
   [signal vs noise](../frameworks/signal-vs-noise.md): on pace,
   watch, act, or no reliable change. Done when each row has a status.
4. **Decompose the outcome change.** Outcome = traffic x conversion
   rate x value. Say which factor moved, then drill into channel,
   campaign, device, language, location. Done when changes sum to the
   total (a bridge table).
5. **Check the change log.** For each material move, list what we
   changed in the preceding 14 days and what the world changed
   (holiday, competitor, outage). Done when each cause is tagged
   confirmed, probable or unknown.
6. **Test the explanation.** Try the opposite story and one mix-shift
   check ([analysis traps](../frameworks/analysis-traps.md)). Done
   when you can say what evidence would prove you wrong.
7. **Write up to three findings** in what / so what / now what form
   ([insight writing](../frameworks/insight-writing.md)).
8. **Rank recommendations** by expected AED impact over effort, with
   confidence. Done when each has an owner role and a date.
9. **State caveats and next week's watch list.**
10. **Hand off** to the Performance Lead and the Account Manager. It is
    an internal read: it is not sent to the client.

## Decision points
- **Budget cut.** Write the notice: what stops, from when, and what
  it will not measure; send it to the Account Manager.
- **Quiet week.** If nothing clears noise, send a one-paragraph note
  and the scorecard; do not manufacture findings.
- **Conflicting channel claims.** If platform totals exceed analytics
  or the store, use
  [platform vs analytics](../frameworks/platform-vs-analytics.md)
  and report one number per question.
- **Incomplete data.** Provisional days (lagged outcomes) are shown
  hatched and excluded from verdicts.
- **Spend near cap.** If pacing is outside plus or minus 10% of plan,
  raise it to the Performance Lead the same day `[judgment]`.

## Escalations
A complaint, alarm or data matter in the task: read the task history
and note any escalation already made, with its date; never repeat it
([escalation record](../frameworks/escalation-record.md)).

## Quality gate
Pre-handoff checklist; bridge table sums; each recommendation has an
owner; no unflagged provisional data.

## Output
`performance-report`, [template](../templates/performance-report.md).

## Failure modes
- Narrating the dashboard. Detect: findings repeat numbers without a
  cause or action.
- Chasing noise: weekly swings on small counts. See noise rules.
- Reporting platform ROAS as profit. Detect: no margin or lag note.

## Effort
Two to three hours per client per week once the pipeline is automated.

## Settled rules, read 2026-12-14 [S14102]
1. **Cut-off rule.** Google says processing can take 24 to 48 hours and
   figures may change in that time; standard intraday data arrives in
   2 to 6 hours, the daily load in about 12 hours or more [S14102].
   So a Monday-morning run closes the week at the last day that is
   48 hours old, shows the two newest days hatched, and never puts
   them in a verdict. Start the next week's comparison from the
   revised figures, not from last week's printed ones.
2. **Restate, do not overwrite.** When last week's number changed after
   revision, print "was X, now Y" once in the header so a reader who
   remembers X is not misled.
3. **Verdict rule per KPI.** Act only when the move is outside the
   noise band and the change log or mix check gives a cause tagged
   probable or confirmed. Outside the band with no cause: "watch,
   cause unknown", with the next test named.
4. **Three findings, not more.** Findings beyond three go to an
   appendix list so the owner role can act on the first three.
5. **Holiday alignment.** Compare to the same week last year only when
   the UAE holiday or Ramadan position matches by week; otherwise use
   the four-week mean and say why ([baselines](
   ../frameworks/baselines-seasonality.md)).

## Traps
- Closing the week on the calendar edge: the two newest days then
  drag every rate down and the "fall" is a lag.
- A bridge table that sums only because a plug row called "other" was
  added; list the plug and shrink it or call the cause unknown.
- Reading a platform-reported week against an analytics week with
  different time zones; set both to Gulf Standard Time before the
  comparison.
- Findings that restate last week's recommendation with no check on
  whether it was done; read the `task-log` first.
- A weekly run for a client whose counts are tiny: one booking is a
  25 per cent swing. Use a rolling four-week view for the verdict.

## Choosing
- Weekly cadence: fits a client with daily spend and over about 30
  outcomes a week `[judgment]`; does not fit one with a handful of
  outcomes, where fortnightly or monthly with a rolling view avoids
  chasing noise.
- Week against prior week: fits stable accounts; against the same week
  last year only when holidays align; against the four-week mean for
  a season shift.
- Full bridge table: fits a material move; a one-paragraph note fits a
  quiet week ([Decision points](#decision-points)).
- Provisional hatching: fits any metric with a lag; a hard stop date
  fits a client who will not read hatching.
Choose by outcome volume, lag and holiday position, not by the
reporting calendar alone.

Sources: [S14102], [S116].
