# Reporting cadence

Verified: 2026-12-14. The freshness clock was re-read today [S18019];
the daily, weekly and monthly thresholds are the agency's rules.

Use when setting what is reviewed, how often and by whom, or when a
client asks for "a report". Each rhythm answers a different question; a
number reviewed at the wrong rhythm creates noise or misses a fault.

Artifact ids: `performance-dashboard`, `performance-report`,
`paid-report`, `social-report`, `ranking-report`, `client-report`,
`client-update` (see `org/artifacts.json`).

## Map

- Lines 22-28: principle.
- Lines 29-44: what is reviewed daily.
- Lines 45-62: what is reviewed weekly.
- Lines 63-78: the monthly client report.
- Lines 79-96: the quarterly review.
- Lines 97-104: seasonality rule.
- Lines 105-115: report design.
- Lines 116-127: what usually goes wrong.

## Principle

Review frequency follows how fast the number can change a decision and
how noisy it is. A daily check looks for faults, not for performance.
Performance is judged on windows long enough to hold a conversion lag
and the weekly cycle.

## Daily (analyst and channel specialist; ten minutes)

Question: is anything broken or burning money?

- Spend against pacing: yesterday's spend vs daily budget, any campaign
  at zero spend, any over 130 percent of daily budget [judgment].
- Tracking alive: conversions recorded in the last 24 hours on each
  primary conversion; a drop to zero on a normally active day is a fault
  until proved otherwise (see
  [data-quality checklist](data-quality-checklist.md)).
- Ad disapprovals, account or payment holds, policy notices.
- Lead handling: new leads without a first response inside the client's
  service time (Daleel emergency jobs: minutes).
- Do not change bids, budgets or creative on one day's results; one day
  is inside the noise ([test statistics](test-statistics.md)).

## Weekly (analyst, channel specialist, performance lead; 45 minutes)

Question: what changed, why, and what do we do about it?

- Primary metric and guardrails against target, with the previous four
  weeks as context. Use the full seven-day cycle, Monday to Sunday,
  not a partial week.
- Spend, cost per result, conversion rate, frequency, impression share
  or reach as the channel requires.
- Funnel quality: qualified-lead rate, show rate, order returns.
- Creative: top and bottom by cost per result with a minimum of 1,000
  impressions and 30 clicks before ranking [judgment]; fatigue signals
  (frequency, falling click-through rate).
- Tests: status, sample reached, any sample-ratio alarm.
- Output: the weekly `performance-report` section and a short action
  list with owner and date. A client update goes only if there is a
  decision or a result, not by habit.

## Monthly (analyst, performance lead, account manager; written report)

Question: are we on the path to the goal, and is the plan still right?

- Goal tracking: month and cumulative against target; forecast to the
  goal date with a range.
- Cost and return: cost per qualified lead or contribution-based return,
  blended efficiency, trend over three months.
- Attribution check: platform-claimed conversions against analytics and
  against the client's own sales or CRM records (see
  [attribution](attribution.md)); explain the gap in one paragraph.
- Channel mix and budget reallocation proposal, with the arithmetic.
- Learnings: what was tested, what it showed, what we do next.
- Output: `client-report`; send within five working days of month end,
  once the data is complete and reconciled [judgment].

## Quarterly (strategist, performance lead, managing director, client
owner)

Question: is the strategy working, and what changes next quarter?

- Business results: revenue, margin, customer count, lifetime value by
  cohort, payback.
- Incrementality evidence for the largest channels; a holdout or geo
  test planned when none exists (see [incrementality](incrementality.md)).
- Benchmarks against the client's own prior year, not outside averages
  (see [benchmarks](benchmarks.md)).
- Tracking audit: re-run the full data-quality checklist; check consent
  rate and its trend.
- Seasonal plan for the next quarter: Ramadan, Eid, summer, Dubai
  Shopping Festival, White Friday, National Day; the calendar is in the
  UAE market pack ([UAE market](../uae-market/SKILL.md)).
- Output: `roadmap-90d` update and `account-plan` update.

## Seasonality rule

Compare Ramadan with Ramadan and Eid with Eid, aligned by days relative
to the festival, not by calendar date: the Islamic calendar moves about
ten to eleven days earlier each Gregorian year [judgment]. Where a
year-on-year comparison is impossible, compare with the same client's
previous period of the same type.

## Report design rules

- Lead with the answer: are we on track, and what is the decision.
- One page of numbers, then explanation. Every chart shows the target
  or prior period for context.
- Show ranges or note noise where a change is inside it.
- Footnote definitions: attribution window, time zone, currency, and
  data completeness. Mark modelled numbers.
- Same metric names and order every period, so a reader can compare.
- Never report a metric without a decision it informs.

## Failure modes

- **Daily-optimisation churn**: bids changed daily reset platform
  learning and chase noise. Cap changes: one meaningful change per
  campaign per week unless a fault demands it [judgment].
- **Report as ritual**: a 40-slide deck nobody reads. Test: can the
  client state the decision after one minute?
- **Late data**: conversions reported before the attribution window
  closes undercount recent days. Mark the most recent days as
  provisional, or hold the report until the window has passed.
- **Moving goalposts**: targets edited to match results. Keep targets
  in the measurement plan with a dated change log.

## What the numbers can bear, read 2026-12-14

Google's freshness page [S14329] gives the clock for a standard
property: realtime in minutes; intraday in 2 to 6 hours; daily
processing typically 12 hours, with these usual times for the prior
day in the property's time zone: BigQuery daily events about noon,
Explore about 11:30, standard reports about 15:30. Google says these
are not an SLA, and that processing can take 24 to 48 hours
[S18019]. Some data arrives up to 7 days late, and credit for key
events can change for up to 12 days as modelling improves.
While intraday only, the paid and organic last click model is used
and the "(other)" row appears more often [S14329].

Rules that follow [judgment]:
- Daily report: read yesterday after 16:00 property time, or mark
  it provisional.
- Weekly report: run on day 3 or later; label the last two days
  provisional.
- Monthly report: freeze on day 12 of the next month, or state that
  key event credit may still move.
- Never compare a provisional day with a settled one.

Choosing a cadence by client:
- Retail with daily promotions: daily pacing from platforms, weekly
  GA4.
- Clinic or advisory with a long cycle: weekly leads, monthly CRM
  outcomes.
- Under AED 10,000 a month: monthly only, with one mid-month check.
