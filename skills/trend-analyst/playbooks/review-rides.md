# Playbook: review the rides

## Trigger

Seven days after a ride posts, and monthly for the client's report.
Output: a short internal note feeding the next `trend-watch` and the
learning log of the analyst's colleagues.

## Inputs

The ride row; the post's figures through `public_read` for the
client's own account; the planned median for that kind.

## Steps

1. Read the post's figures on the 7th day. Done when views, saves,
   shares and comments are noted with `notRead`.
2. Compare with the client's median for that kind over the last 8
   posts, using the engine's measures. Done when there is a ratio and
   the count beneath it.
3. Compare timing: hours from first seen to posted. Done when the
   slowest link is named.
4. Classify: beat (at least 1.5 times the median), met (0.8 to 1.5),
   missed (under 0.8) [judgment]. One post proves little: say so.
5. Write what to change: the thing's choice, the speed, the
   making.
6. Retire a trend type that missed in three tries; widen a type that
   beat in three.

Watch time, drop-off, comment quality and the monthly page are in
[read a ride's retention](review-ride-retention.md).

## Dating a ride

A review that does not date the ride blames the wrong link. Write four
dates, each in Gulf time, from the saved rows and reads, never memory:

1. **First seen** by the agency (the row's first-seen date).
2. **Row written** and **released** (the `by` hour and the hour the
   client released).
3. **Stage at release**: re-run the placing steps of
   [trend life](../frameworks/trend-life.md) on the reads saved nearest
   to the release date: accounts in the last 14 days, a leader used it,
   the copies' median against their own. Write Seed, Rise, Peak or
   Fade, and the counts.
4. **Age at release**: days from the thing's first post in the named
   set to the release, against the stage's life (a sound 2 to 5 days
   from first seen, a format 4 to 10 weeks).

Read the dates: released at Rise inside the window, on time; at Peak,
late; at Fade, the call should have been `pass`. Then say which link was
slowest (read, fit, make, check, release). Worked: first seen Wed 09:00,
row 11:00, make and check ran to Fri 10:00, released Mon 11:00; at
release 4 of the 5 leaders had used it (Peak), copies' median 0.7 of
their own: late, a speed miss of one weekend; the type is not retired.
Without the four dates the review is "monitor again".

## Decision points

- A miss on a late ride is a speed miss, not a taste miss: do not
  retire the type.
- A miss with a fit failure at the start: tighten the fit tests.
- A beat from a boost: separate paid from unpaid.

## Failure modes

- Judging one post.
- Crediting the trend for a lift that came from a sale.
- Never closing the loop: unreviewed rides teach nothing.

## Effort

20 minutes a ride.

## Choosing

- A miss caused by speed: fix the chain; the type stays.
- A miss caused by fit: tighten the five tests; the type may go.
- A beat: ask what the leaders did not do; note it before copying it.
- One ride: a log line, not a policy.
