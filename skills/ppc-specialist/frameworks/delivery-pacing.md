# Delivery pacing and under- or over-delivery

Verified: 2026-12-10

Use on guaranteed or booked buys (impressions or time bought from a
publisher, or a reservation on a platform) to decide whether
delivery is on track and what to check when it is not. Budget pacing
on auction platforms is in the performance lead's pacing file; this
file is about units delivered against units contracted.

## Measure

- Delivery % = units delivered / units contracted x 100.
- Time % = days elapsed / flight days x 100.
- Pacing index = delivery % / time % x 100. 100 is on plan; act below
  90 or above 110 after the first week [judgment].
- Required daily run-rate = units left / days left. Compare with the
  best day so far; if the need is above the best day, the shortfall
  is already locked in.

## Check order when delivery is low

1. Plan and order: do the booked units, dates and budget match the
   approved plan? A typing error on the IO explains many shortfalls.
2. Dates and day-parting: does the start date follow the parent's start
   (see [trafficking](../playbooks/trafficking-and-tag-qa.md))?
3. Creative: approved, loaded, assigned to the line, correct size.
4. Targeting: multiply the filters and estimate the pool
   ([pool test](#over-narrow-targeting-test)).
5. Frequency cap: caps stop the same users receiving more units
   [S307].
6. Priority and competition: another booking of higher priority or
   similar priority wins the slot [S307].
7. Floor and separation: competitive exclusions or price floors too
   strict [S307].
8. Tracking: no data may mean a broken pixel; compare the
   publisher report with the agency server ([discrepancies](discrepancies.md)).
9. Seasonality: check last year's curve before touching a campaign
   that will catch up; December and Ramadan evenings run differently
   [judgment].
10. Done when one cause is named with evidence and one change logged.

A publisher server can show why a line is not delivering; ask the
publisher for that report [S307].

## Over-delivery

1. Check the cap on the IO and who serves. With a third-party server
   the bonus cap in the IAB and 4A's model terms (US, not UAE law) is
   10% [S308].
2. Ask the publisher to pause once the guaranteed level is reached;
   notice in writing, and expect up to two days to stop [S308].
3. Done when the units billed are at most the agreed cap.

## Over-narrow targeting test

1. List every filter (age, gender, geography, interests, device,
   language, day-part) and the pool each leaves, from the platform's
   own estimate or the publisher's forecast.
2. Compare the pool with the goal: units wanted / frequency cap = the
   least people needed.
3. Example: a pool of 15,000 people with a cap of 3 a week and a goal
   of 2,000,000 impressions in 4 weeks needs far more people. The line
   cannot deliver; widen a filter or cut the goal.
4. Done when pool x cap x weeks is above the goal with 30% headroom
   [judgment].

## Optimisation levers inside a booked buy

Raise the frequency cap (for example one a day to two or three) if
reach allows; loosen targeting; drop the weakest placements; change
priority; shift units towards the placement delivering. Agree changes
with the publisher in writing and pull a report after each.

## Failure modes

- Fixing delivery by loosening geography to all UAE for a local
  event: clicks arrive, sales do not.
- Reading a Saturday or Sunday dip as failure when it is the weekly pattern.
- Buying more of a placement whose creative is the weak point.
