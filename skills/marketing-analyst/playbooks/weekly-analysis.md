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
10. **Hand off** to the Performance Lead and the Account Manager.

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
