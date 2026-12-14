# Playbook: forecast and track against target

## Trigger
Setting or revising a goal, mid-month pacing, quarterly planning, a
budget change request.

## Inputs
Twelve or more months of outcomes if they exist, the goal,
`budget-allocation`,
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

## Fast and slow demand drivers
Sort every driver by how fast it moves and refresh it at that speed
`[judgment]`:
- **Fast** (days): heat and weather, competitor price and offers, day
  type and month-end pay timing, ad auction cost, stock and delivery
  wait, social buzz, exchange rates for travel-linked demand.
- **Slow** (months): consumer confidence, income, how the product is
  seen, review sentiment, tourist arrivals.
Fast drivers go into the weekly pacing line; slow ones into the range
and the quarterly re-forecast. Done when each driver in the forecast
has a source, a speed and an owner.

## Formula and worked example
Weekly outcome = planned spend (AED thousand) x efficiency (outcomes
per AED thousand) x seasonal index. Range: efficiency at the 10th
percentile (low), the mean (central) and the 90th percentile (high) of
the last eight weekly values. Seasonal index = the week's value over
the annual weekly average, from last cycle, with holidays moved to this
year's dates.

Daleel, peak week: spend AED 4,150 (4.15 thousand); eight weekly
efficiencies 26.1, 24.8, 27.3, 25.5, 23.9, 26.6, 25.0, 27.0 jobs per
AED thousand: 10th percentile 24.5, mean 25.8, 90th percentile 27.1.
- Index 1.15: low 4.15 x 24.5 x 1.15 = 117; central 123; high 129 jobs.
- Index 1.30 (hot week): central 139, high 146; capacity is 130 jobs a
  week, so the forecast is capped at 130 and the surplus is lost demand
  the dispatcher must be warned about.
- Pacing for a month goal of 520 jobs: straight line by day 12 is
  520 / 30 x 12 = 208; actual 190 is 91% of pace; at that daily rate the
  month ends near 475, so show the gap and the options.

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

## Long-lag funnels: admissions windows and big tickets
Sales close weeks or months after the spend, so the outcome in the
bank is the last stage, not the first. Plan and report in stages.
Worked case: [Dune Crest Academy](../examples/launch-funnel-marsa.md).
1. **Name the stages and the lag of each:** lead, qualified lead,
   meeting or tour, seat deposit, signed enrolment. A seat deposit is
   a refundable booking, never a sale; an enrolment is signed. Done
   when every stage has a CRM date field.
2. **Back out the funnel from the target.** Divide the enrolment
   target by each stage rate in turn: enrolments / deposit-to-
enrolment rate gives deposits, and so on up to leads. Done when the leads needed
   and the cost per lead
   allowed (budget / leads) are written.
3. **Give each rate a range,** from the last comparable launch and
   the calendar, not a point. A launch crossing Ramadan moves
   tours, so the last window is not a like-for-like source.
4. **Use matured cohorts for any sales claim.** A cohort is the leads
   created in one week. Read its enrolments only when most of its deposits have
   passed the median deposit-to-enrolment time; read at day 60 and day 90.
   Until then a cohort shows leading stages only.
5. **Build the board page on leading indicators** against pace:
   leads, qualified, tours, deposits, each with the pace line from
   step 2. Enrolments are shown but marked immature. Cost per lead and per
   meeting are shown; cost per sale and ROAS are not, until a cohort
   matures. Deposits carry their refund rate beside them.
6. **Reconcile sales to the school's own enrolment register,** not the ad
   or CRM count. Done when the two totals match or the gap is named.
7. **Say what is not seen:** open days, walk-ins, outdoor, referrals.
   Digital is reported as contribution by first-touch lead source,
   not as the cause of the launch.

### Realised return at a maturity point
Interim sales are not the return. Net them first, then project.
1. Net interim sales for the cancellation or refund rate seen so far
   on cohorts old enough to show it.
2. Project the rest to the maturity point with the rate's own range.
3. Divide by spend; give two readings (low and high cancellation)
   and a range, never one figure.
Worked (made-up): day 60 gross AED 800,000; spend AED 170,000. Gross
return 4.71 is wrong. Cancellations seen so far 12%, projected 15 to
18% at day 90 on gross AED 1,000,000: net 850,000 to 820,000; return
5.00 to 4.82. Report "about 4.8 to 5.0 at day 90".

Formula: stage target = next stage target / stage rate. Cost per
stage = spend / stage count. Cost per enrolment = spend / enrolments, also shown
as a share of sales value.

## Pacing against platform budget rules, read 2026-12-14 [S14119]
Google Ads help says the average daily budget is an average: on some
days spend can reach two times the daily budget for most campaigns,
and on others fall short, while the monthly limit is 30.4 times the
daily budget [S14119]. So pacing is judged on the cumulative month,
not the day: a day at 180 per cent of budget is inside the rule, a
month above 30.4 times is not. The straight-line pace in step 5 uses
the monthly amount divided by days, and the dashboard must show the
cap line at 30.4 times the daily budget beside it.

Re-run of the worked pacing check, in code: 520 jobs a month goal, day
12 actual 190 against 208 straight line is 91 per cent; at 190 / 12
jobs a day the month ends near 475. A seasonal-shaped line moves the
day-12 target: if the first 12 days normally carry 36 per cent of the
month, the target is 187 and the same 190 is 102 per cent of pace.
Choose the shaped line when at least a year of history exists.

## Decision rules
1. **Shaped line over straight line** when the business has a weekly or
   holiday shape and at least a year of data; else straight, labelled.
2. **Pace flag at plus or minus 10 per cent** of the shaped line,
   raised the same day `[judgment]`.
3. **Cap at capacity**, shown beside demand.
4. **Re-forecast on triggers**; never on a rhythm alone.
5. **Spend pacing** and **outcome pacing** are two lines; a client can
   be on spend and behind on outcomes.
6. **Do not scale linearly** beyond 20 to 30 per cent more budget
   without a response curve ([response curves](
   ../library/g7/response-curves.md)).

## Traps
- Alarm on one day above the daily budget, which the platform allows
  [S14119].
- Using last year's holiday weeks.
- Forecasting from a month containing a one-off spike.
- A range built from three weeks of efficiency.
- Reading a lagged outcome (contracts) at day 12 without the lag.

## Choosing
- Straight-line pace: fits a steady, non-seasonal service in its first
  months; does not fit retail, hospitality or anything with Ramadan or
  weekend shape.
- Shaped pace: fits a year or more of history.
- Range from percentiles of weekly efficiency: fits eight or more
  weeks; fewer gives a wide range with a re-forecast date.
- Capacity cap: fits technician, seat or stock-bound clients; not
  needed for an unconstrained online shop.
- Leading-indicator forecast: fits long-lag funnels (admissions,
  property); outcomes forecast fits same-week conversions.
Choose by history length, seasonality and whether the outcome is
capacity-bound or lagged.

Sources: [S14119].
