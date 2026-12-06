# Playbook: forecast and track against target

## Trigger
Setting or revising a goal, mid-month pacing, quarterly planning, a
budget change request.

## Inputs
Twelve or more months of outcomes if they exist, the goal, budget,
[baselines and seasonality](../frameworks/baselines-seasonality.md),
the calendar of Ramadan, Eid and school terms.

## Steps
1. **Build the baseline forecast** from the last full cycle,
   seasonally adjusted: outcome = spend x efficiency, with efficiency
   from the trailing eight weeks. Done when it reproduces last
   period within 10% `[judgment]`.
2. **Add the calendar.** Shift events by their dates this year, not
   last year's. Done when each holiday window has its own factor.
3. **Set the range, not a point.** Low, central, high from the spread
   of past weekly efficiency. Done when the plan shows the range.
4. **Check capacity.** For capacity-bound clients (Daleel's
   technicians) cap the forecast at delivery capacity. Done when
   forecast demand and capacity are both shown.
5. **Track pace.** Daily cumulative outcome against the straight-line
   and the seasonal-shaped target line. Done when the dashboard shows
   both lines and the projected finish.
6. **Re-forecast on triggers**, not by habit: budget change, tracking
   change, a miss beyond the range two weeks running. Done when each
   re-forecast states what changed.
7. **Report the gap and options:** money needed to close it at current
   efficiency, and the diminishing-return caution.

## Decision points
- **Little history.** Use a wide range and name the first re-forecast
  date after four weeks of data.
- **Linear scaling is wrong.** Efficiency falls as spend rises; do not
  scale outcomes in proportion to budget beyond about 20 to 30%
  `[judgment]` without a response curve.
- **Target unreachable.** Say so early with the number and the options;
  do not stretch assumptions to fit.
- **Lagged outcomes** (contracts, long sales cycles): forecast
  leading indicators and apply the observed lag and close rate.

## Quality gate
Range shown; assumptions listed; holiday dates checked for this year;
capacity limits applied.

## Output
A forecast table in the `performance-report` and the dashboard target
line.

## Failure modes
- Straight-lining a seasonal business.
- Using last year's Ramadan dates. Detect: holiday factor falls in the
  wrong weeks.
- Forecasting from a polluted baseline (a one-off spike).

## Effort
Two to four hours; ten minutes per weekly refresh.
