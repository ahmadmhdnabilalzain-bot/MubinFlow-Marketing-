# Geo test design: units, power and the calendar

Verified: 2026-12-11

Use with [incrementality](incrementality.md) when a client wants to know
whether a line of spend causes sales and a platform lift study is not
available or does not cover stores. Example:
[Badr geo test](../examples/badr-geo-test.md).

## Write before the start

1. The question and the decision each result changes.
2. The outcome: orders from the client's own records, by unit (online
   orders, plus loyalty-linked store sales). Never platform conversions.
3. The units, how they are matched, and the assignment, written down and
   locked before spend changes [S108].
4. The power sum below, and the smallest lift that can be read.
5. The decision rule in numbers; the dates; what is not touched.

## Units and contamination

- Use as many units as the platform allows, matched in pairs on history.
  With 41 units and two years of weekly data, match on 104 weeks of
  orders; shares of the total that are alike in level and in shape.
- Take out a buffer: units on borders and commuter belts, where people
  live in one unit and are reached in another. Say how many are dropped.
- A planned control must look like the treated unit. A small emirate that
  feeds a large one (people commute, stores serve both) is not a control.
- Dose check: each week, check the cells stay on plan (spend in test cells
  and control cells). A cell that drifted is reported, not hidden.
- Use physical-presence targeting, not interest in a place [S108].

## Power: the sum

With pairs matched on history, the noise of the difference between the two
cells is smaller than the noise of each:

    sd(diff) = sd x sqrt(2 x (1 - r))

where sd is the weekly noise (after seasonality) and r the correlation of
the pair. Read over n weeks the error shrinks:

    SE = sd(diff) / sqrt(n)
    smallest readable lift  = 2.8 x SE   (80% power, 5% two-sided) [judgment]

Worked: noise 6%, r = 0.9: sd(diff) = 6% x sqrt(0.2) = 2.7%.
- Six weeks: SE = 2.7 / sqrt(6) = 1.1%; smallest readable lift 3.1%.
- Two weeks: SE = 2.7 / sqrt(2) = 1.9%; smallest readable lift 5.3%.

Compare the smallest readable lift with the lift that matters (see
[break-even incremental share](break-even-incremental-share.md)). If the
lift that matters is 13.5% and six weeks can read 3.1%, the test is more
than strong enough; two weeks cannot decide a brand-building line, which
acts over weeks, only a crude one. If the smallest readable lift is above
the one that matters, lengthen, add units, or do not run.

## Calendar rule

A test needs a clean window: no peak that treated and control cells would
feel differently, and no big change of price or stock. Draw every peak on
one line (festival, Ramadan, Eid, sale) and find the longest gap. If there
is none, run across the shift and make sure both cells share it: the
assignment is spread evenly across the pairs, so the shift lands in both
cells equally and cancels in the difference. Then:

- Add a cool-down after the spend change (about two weeks) so that
  lagged orders land before the read.
- Read once, on the date fixed. A week-4 look is an interim, shown as a
  range, never a decision.
- Moving dates (Ramadan, Eid) are estimates until the moon sighting; keep
  the read date a week clear of both.

## Decision rule (write it before)

State the break-even lift L. Cut when the upper bound of the measured lift
is below L; keep when the lower bound is above L; if the range spans L,
move 15% of the line in the direction of the point estimate, then re-read
[judgment]. Report with the range.

## Failure modes

- Two weeks, two small units, a neighbour as control.
- Platform conversions as the outcome.
- Changing creative or budget in test cells during the run.
- Moving the money on a dashboard before the read.
