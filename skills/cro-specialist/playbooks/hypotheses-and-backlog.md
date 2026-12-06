# Playbook: hypotheses and the prioritised backlog

Trigger: an audit, research or funnel analysis produced findings.
Output: a ranked backlog inside the `cro-audit` and test candidates
for `experiment-plan`. Effort: 1 to 2 hours.

## Hypothesis format

"Because [evidence, grade], changing [element] for [segment] will
change [primary metric] by about [size], because [mechanism]."
Example: "Because 62% of mobile form starts abandon at field 8 (A) and
recordings show phone-number errors (B), accepting any number format
for mobile visitors will raise form completion from 24% to 30%
because it removes a blocking error."

## Inputs

The findings of a `cro-audit`, research notes, `optimisation-plan`
and `performance-report`.

## Steps

1. One finding becomes one hypothesis. If a finding needs two
   changes, split it or run it as a single bundled change and
   say so.
2. Triage each hypothesis into one of four lanes:
   - Fix: a defect or a clear best-practice failure with low risk
     and no effect on claims or price (broken link, missing label,
     slow hero image). Ship; monitor.
   - Test: uncertain effect, reversible, traffic allows.
   - Research: the cause is unknown.
   - Park: low value or unclear.
   Done when every item has a lane.
3. Score Test and Fix items. A simple model [judgment]:
   - Impact 1 to 5: share of conversions touched times the likely
     effect.
   - Confidence 1 to 5: 5 = grade A evidence, 3 = repeated B, 1 = only
     C or D.
   - Cost 1 to 5: 1 = a day or less of work; 5 = weeks.
   - Priority = (impact x confidence) / cost.
   Each score carries a one-line reason. Scores without reasons are
   rejected at review.
4. Cap work in progress: no more than two live tests per page, and no
   overlapping tests on the same traffic [judgment].
5. Sequence: big leaks first, then quick fixes in parallel with tests
   because they do not use test traffic. Done when the next 30 days
   are scheduled.
6. Review monthly: re-score with new data; retire items that lost.

## Valuing a change in AED

Express impact in money so the performance-lead can compare it with
media spend. Value of one extra conversion = share that becomes a sale
x revenue per sale x gross margin. Worked cases (fixture figures):

- Sahaab: 72% of booked consultations attend; first-visit value AED
  650; gross margin 60%. One extra booked consultation is worth
  0.72 x 650 x 0.60 = AED 281 of margin from the first visit alone,
  before the 48% of attendees who buy a treatment. Ten extra a month
  is about AED 2,810 a month of first-visit margin.
- Daleel: 46% of leads become booked jobs; average job AED 290; margin
  42%. One booked job earns 290 x 0.42 = AED 122 of margin against the
  AED 45 cost cap; one extra lead is worth 0.46 x 122 = AED 56.
- Rimal: average order AED 138 at 58% margin is AED 80 per order; a
  14% refusal rate on COD orders removes the order and costs delivery.
- Tharwa: 22% of qualified leads become clients at AED 30,000 a year,
  margin 52%: one qualified lead is worth 0.22 x 30,000 x 0.52 =
  AED 3,432 of annual margin, which is why quality beats volume.

Use the result in the impact score: an item that adds AED 2,000 a month
and costs a day outranks one that adds AED 300 and costs a week.

## Decision points

- Expected effect: take it from the client's data on similar changes,
  else assume a modest effect. Published uplifts are ideas, not
  forecasts. Most tests do not win: Bing reported fewer than a third of
  experiments moved the metric they targeted [S27]; plan for about one
  win in three [judgment].
- If the sample-size check (see [experiment plan](experiment-plan.md))
  says the test cannot finish in 8 weeks, move the item to Fix or to
  the [low-traffic playbook](low-traffic-pages.md).
- A hypothesis that changes legal text, price or a medical claim needs
  the client's signer before scheduling.

## Failure modes

- A backlog dominated by cosmetic tests (colours, button shapes).
- Scoring that always favours the auditor's favourite.
- Never retiring ideas; the backlog becomes a graveyard.

## What to check first when the backlog is stuck

Is traffic too low? Is tracking trusted? Are owners (developer,
copywriter, designer) available? Unowned items do not move.
