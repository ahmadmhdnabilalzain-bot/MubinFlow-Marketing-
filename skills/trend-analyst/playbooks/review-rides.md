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
