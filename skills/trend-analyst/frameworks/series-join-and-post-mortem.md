# Read a changed series, time the join, learn from past rides

Read when an export changed under you, when someone asks "when do we
join", or when a quarter of rides needs a verdict and a fund. Every
rule here is an agency rule of thumb [judgment] fixed before reading.
It ends in a call with a "by" hour, never a number alone.

## When you need X, read from the line of Y

- A series with a query change, a sampling change or a short window:
  "Rebuild the series".
- "When do we join, is it too late": "Time the join".
- A quarter of rides, a fund to set: "Post-mortem and the fund".

## Rebuild the series before reading it

Interval and small-sample rules are in the measurement pack
([small samples](../../measurement/small-sample-decisions.md),
[reconciling reports](../../measurement/reconciling-reports.md)); this
file adds the order of work and the call.

Two things changed in the same week, or one export is longer than the
others: the raw ratio is not a finding. Do these in order.

1. **Write each change with its date** beside the series: the query
   edit, the platform's sampling or tool change, the window length.
   Two changes on one date cannot be split by arithmetic; say so.
2. **Make the windows equal**: divide each count by its days (a
   9-day export of 520 is 57.8 a day, not 520). If weekdays differ,
   re-cut both to whole weeks or compare the same weekdays.
3. **Re-run the new query over the old weeks** (or the old query over
   the new). The same query across every week is the only series that
   can be read. Done when one query spans all weeks.
4. **If the old weeks cannot be re-run**, bracket: the lowest ratio
   (all of the jump is the query) to the highest (none of it is). A
   bracket whose low end is under 2.0 is a `watch`, not a rise.
5. **Count the source kinds.** A listening export is one kind; a
   rise needs a second ([what rising means](what-rising-means.md)).
6. **Call it** with the figure that would change the call and a "by"
   hour for the re-read, in Gulf time.

Worked case, Bahar Tea House, "cold brew": weeks 1 to 4 read 80, 85,
90, 83 (mean 84.5, 12.1 a day); weeks 5 and 6 read 210 and 190, but
the query gained an Arabic spelling and the platform changed sampling
in week 5, and week 6 ran 10 days. Per day: week 6 is 19 against 12.1,
a raw ratio of 1.6, not 2.25. The two changes share a date, so the
lowest honest ratio is not known. Call: `watch`; re-run the new query
over weeks 1 to 4 by Mon 14:00 Gulf; ride only if the like-for-like
ratio is 2.0 or more and a second kind agrees.

## Time the join

Join where the expected gain beats the cost of being late.

1. Place the thing on its curve ([trend life](trend-life.md)) and
   take the window end: first seen plus the stage's life, less one
   day.
2. Build the chain backwards ([speed](speed-and-timing.md)). If the
   release hour lands after the window end, the call is `pass` or
   `calendar`; say the date it fails.
3. Join in Rise, never after Peak. Signs of Peak: five or more
   accounts in the field posted it in the last two days, or the
   week's posts are no longer growing by half. After Peak, a ride is
   a late brand: record `pass` and the format-with-a-life option.
4. If a standing or day lane would cut the chain under the window,
   say what the client must release and by when. It is the client's
   decision; recommend `pass` unless the release is already in hand.

Worked case, Lamsa Furniture: a sound seen Wed 09:00 at 6 posts, up
from 2 a day earlier (about 3 times a day, two accounts the client
follows, none the field's leaders). Stage Rise. Row and screen to 12:00,
a still from a template 6 hours (Wed 12:00 to 18:00), check 4 hours
(Thu 09:00 to 13:00): `ride`, by Thu 13:00 Gulf, sound
cleared for paid use or a substitute named. Had it been seen on Thu
14:00 the make would meet Friday's half day and the by hour would fall
on Monday; if that is past the window end, `pass`.

## Post-mortem and the fund

1. For each ride write four dates from the saved rows: first seen,
   row written, released, window end. The slowest link is the fix.
2. Class each ride by ratio to the client's own median: beat 1.5 or
   more, met 0.8 to 1.5, missed under 0.8
   ([retention](../playbooks/review-ride-retention.md)). Fewer than
   five comparable posts: no median, say so.
3. Name the cause of each miss: released after Peak (a speed miss, the
   type stays); failed fit at the start (tighten the five tests);
   weak hook or pace (a craft miss). One ride proves nothing about a
   type; retire or widen only on three of a kind.
4. **The fund decision.** Release a fund in tranches, one per called
   ride; hold a reserve, at least 5 per cent as in the [budget
   playbook](../playbooks/budget-and-measure-a-trend.md), for a ride
   that passes every gate late. Do not set the media sum: recommend it to
   the Account Manager with the reason and the stop point.
5. End on a decision: the tranche size for the next called ride, the
   rule that unlocks it (two kinds, four fit tests, no red gate), and
   the review hour.

Worked case: AED 18,000 for a quarter after rides at 1.8 (beat), 0.9
(met) and 0.6 (missed, released at Fade). Decision: three tranches of
AED 5,000 and a reserve of AED 3,000; the miss was speed, so the type
stays and the chain is cut by one day before the next release; review
Wed 15:00 Gulf.
