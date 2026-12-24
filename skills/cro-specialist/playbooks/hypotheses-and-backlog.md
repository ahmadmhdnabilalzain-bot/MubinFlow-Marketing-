# Playbook: hypotheses and the prioritised backlog

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added that day are the agency's own judgment.)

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
Task words: "write the hypothesis", "backlog from these findings".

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
   rejected at sign-off.
4. Cap work in progress: one live test per page at a time, and no
   overlapping tests on the same traffic [judgment].
5. Sequence: big leaks first, then quick fixes in parallel with tests
   because they do not use test traffic. Done when the next 30 days
   are scheduled.
6. Re-score monthly: with new data; retire items that lost.

## Valuing a change in AED

Express impact in money so the performance-lead can compare it with
media spend. Value of one extra conversion = chance it becomes a sale x
contribution of that sale. Contribution, not gross margin, is the
measure; the method and the break-even are in the
[measurement pack](../../measurement/SKILL.md) (unit economics file).
Worked cases with the fixture figures:

- Sahaab: a booked consultation is expected to be worth AED 871 of
  twelve-month contribution (72% attend x 48% buy = 34.6%; AED 4,200
  x 0.60 = AED 2,520; 0.3456 x 2,520), the measurement pack's figure.
  Ten extra booked consultations a month are worth about AED 8,710.
- Daleel: 46% of leads become booked jobs; a one-off job averages AED
  290 at 42% gross margin. The fixture gives no contribution, so use
  AED 122 (290 x 0.42) as a ceiling per booked job and say so; one
  extra lead is then worth at most 0.46 x 122 = AED 56.
- Rimal: contribution before advertising is AED 53.59 an order
  (break-even return on ad spend 2.58); a refused cash-on-delivery
  order costs AED 138.96, or AED 5.45 on every order placed.
- Tharwa: 22% of qualified leads become clients at AED 30,000 a year
  and 52% gross margin: 0.22 x 15,600 = AED 3,432 per qualified lead,
  which is why quality beats volume.

Use the result in the impact score: an item that adds AED 2,000 a month
and costs a day outranks one that adds AED 300 and costs a week.

## Fill every slot from the data you hold

The format's example shows the shape; copy the shape, never the
numbers or the blanks. Before writing, open the data the task gave or
the client holds, and fill all five slots:

1. Evidence: the finding, its grade and its source (table, recording
   set, note, with the date range).
2. Segment: who it applies to (device, language, source), taken from
   the data, not guessed.
3. Metric: the one primary metric, by its exact event name.
4. Expected size, with its basis: the client's own data on a similar
   change, else a modest stated assumption (say "assumed"). Give the
   number and the AED value ([valuing a change](#valuing-a-change-in-aed)).
5. Mechanism: why the change should move the metric, in one sentence.

A slot with no data reads "Not known: how it will be found, by when".
A hypothesis with an empty slot, a bracket or a placeholder is not
finished and is not scored or sent for sign-off.

Worked case (fictional): a car-detailing booking form, 28 days,
1,840 form starts, 843 submitted (45.8%). Field-level table from the
client's analytics:

| Field | Reached | Left here |
|---|---|---|
| Name | 1,840 | 66 |
| Mobile number | 1,774 | 142 |
| Email | 1,632 | 98 |
| Preferred date (calendar) | 1,534 | 521 |
| Time slot | 1,013 | 130 |
| Notes (optional) | 883 | 40 |

Value of a booking: 80% attend x AED 140 contribution = AED 112
(client's figures).

- H1. Because 521 of 1,534 who reach the date field leave (34%, grade
  A: client analytics, 28 days), showing the next seven open dates as
  buttons above the calendar, for all form starts, will raise
  `booking_submit` completion from 45.8% to about 51.7%, because the
  visitor sees an open date without opening a calendar. Size basis:
  assumed one in four leavers stays (130), 83% of those who pass the
  date field submit (843 of 1,013), so about 108 more bookings, about
  AED 12,100 a month.
- H2. Because 142 of 1,774 leave at the mobile number (8%, grade A),
  accepting any number format for all starts will raise completion by
  about 1.0 point (assumed: one in four of the leavers stays, about 35
  extra; 52% of those past this field submit, 843 of 1,632, so about
  18 bookings, about AED 2,000 a month).
  Mechanism: it removes a blocking format error. Evidence of the error
  itself: Not known: read 20 recordings of that step, by Thursday.
- H3. Because 130 of 1,013 leave at the time slot (13%, grade A), saying
  "we confirm by WhatsApp" beside the slot for all starts will raise
  completion by about 1.7 points (assumed: one in four stays, 33;
  95% of those past the slot submit, 843 of 883, about 31 bookings,
  about AED 3,500 a month), because it removes the fear of a wrong slot. Cause:
  Not known: check the exit survey answers on that step, by next Wednesday.

## Advanced use [judgment]

- **Rescore monthly.** Evidence grades move as tests finish; a backlog
  that never changes order is not being read.
- **Bundle with care.** A bundled change tells you the bundle worked, not
  which part; use bundles for defects and for pages with no traffic to
  split.
- **Keep a graveyard.** Log each result, the size and the interval, so
  the same idea is not retried; link it to the finding.
- **Cost includes review.** Count legal, claims and Arabic review days in
  cost; they often exceed build time.

## Choosing

- Ten or more findings: score and rank; ship the top fixes now.
- Few findings, much traffic: test the top two in sequence.
- Cause unknown for the biggest drop: research first, not a guess test.
- Client's own idea: write it as a hypothesis with the evidence they have;
  if none, route to research.

## More traps

- Scoring confidence from the strength of the opinion.
- A backlog sorted by cost alone.
- Hypotheses that name no metric or segment.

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
