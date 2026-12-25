# Playbook: deep read of a candidate trend

Verified: 2026-12-14

Trigger: a lead from the daily scan, a platform list or a client
question that may justify a ride, a brief or a paid sum. Output: a
two-page deep read with a verdict (ride, adapt, watch, skip), a
window and a why-not line. Unit L9 (T2 to T4).

Decision rule: ship a "ride" only when the signal check says rising,
two different sources agree, the decay window is not under 3 days, the
fit and risk score clears and the why-not line names every other
verdict; otherwise ship "watch" or "skip" with the reason.

## Steps

1. Lead and origin (20 minutes). Record the list, filter and time
   ([platform-trend-lists](platform-trend-lists.md)); find the origin
   and the stage ([read-news-and-forums](read-news-and-forums.md)).
2. Series (30 minutes). Build 28 or more days of daily counts for the
   term group, Arabic and English; save as JSON; the check runs on your
   text (`scripts/check-trend-signal.mjs`).
   Done when the verdict, z, ratio and the parameters are written.
3. Triangulate (20 minutes): a second source that sees other people
   ([trend-statistics](trend-statistics.md)); who is driving it.
4. Window (20 minutes): decay fit or event calendar
   ([trend-forecasting](trend-forecasting.md)); tipping-point test.
5. Meaning (30 minutes): meme anatomy
   ([meme-anatomy](meme-anatomy.md)) or semiotic read
   ([semiotics](semiotics.md)); the sensitivity screen; send Arabic
   and heritage lines to the gulf-reader.
6. Insight and action (30 minutes): [trend-to-insight](trend-to-insight.md);
   format and sum ([trend-formats-and-paid](trend-formats-and-paid.md));
   creator only as advice, not sold until talent signs up
   ([creator-trend-partnership](creator-trend-partnership.md)).
7. Measure plan (10 minutes): baseline and effect rung
   ([trend-effect-and-category-map](trend-effect-and-category-map.md)).
8. Write the hand-in and the why-not line.

## Starting point and departure

Starting point: steps 1 to 4 for every lead; 5 to 7 only for a lead that
survives. Depart: an event on the calendar; skip step 2 and use last
year's event. Trap: spending the whole hour on a lead that fails the
series check at step 2; stop there and write "skip".

## Hand-in

Lead record; origin and stage; script output; second source; window;
meaning read; insight; format and sum; measure plan; verdict; why-not
line: one clause for each verdict not chosen. Charts follow
[data-storytelling-and-sheets](data-storytelling-and-sheets.md).

## Quality gate

All must hold: list and filter recorded with time; the script ran and
its output is pasted; the second source is independent; every number
has a base; no sum assumes a paid tool; Arabic read by the
gulf-reader; the why-not line is present; no claim of compliance.

## Failure modes

A verdict from the list's rank alone; skipping the baseline; a
window with no review date; a forecast given as a date; a "ride" with
no why-not line.

## Choosing

- Full deep read: fits a ride with money, a creator or a client
  report; does not fit a free post on an event day. Near
  alternative: the daily scan and ride-a-trend, which are faster.
- Series check only: fits a lead needing a yes or no in 30 minutes;
  does not fit a trend with images or rituals. Near alternative:
  add the meaning read.
- Skip the deep read: fits a fixed event on the calendar
  (event-moments), where timing is known.
