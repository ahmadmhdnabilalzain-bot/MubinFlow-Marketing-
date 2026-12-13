# Time zones and the UAE week

Verified: 2026-12-13

## When to read

Before any `scheduledFor`, and whenever a post went out at a time
the client did not expect. This is the most common silent error in a
scheduling service.

## Map

For the rule, read "What Zernio does with a time". For the UAE
values, read "Asia/Dubai". For the checks, read "Verify".

## What Zernio does with a time

| You send | Zernio reads it as |
|-|-|
| `2027-01-04T19:30:00Z` | the UTC instant; `timezone` ignored |
| `2027-01-04T19:30:00+04:00` | that instant; `timezone` ignored |
| `2027-01-04T19:30:00` | wall-clock time in `timezone` |

The default `timezone` is `UTC` [S8].

- Trap: `scheduledFor: "2027-01-04T19:30:00"` with no `timezone` is
  19:30 UTC, which is 23:30 in the UAE. The post goes out four hours
  late and the response looks normal [S8][judgment].
- A queue has its own `timezone`, independent of any post's [S8].
- The response returns `scheduledFor` as a UTC instant plus the
  `timezone` you sent; read it back [S8].

## Asia/Dubai

- Send `timezone: "Asia/Dubai"` on every request and on every queue.
  The UAE is UTC plus 4 all year and has no daylight-saving change
  [judgment]. An absolute time with `+04:00` is equivalent; choose
  one style per integration and keep it.
- The client's grid is written in Gulf Standard Time (UTC plus 4), as
  the scheduling playbook already requires.
- Why the zone name and not a fixed offset: the zone name keeps the
  grid right if the rule ever changes and reads cleanly in logs
  [judgment].
- A client abroad (an owner travelling) does not change the zone: the
  audience's clock decides.

## The UAE week

- Weekend Saturday and Sunday; Friday a half day [judgment, from the
  scheduling playbook and its sources]. The queue's `dayOfWeek` is
  0 Sunday to 6 Saturday, so Friday is 5, not 6 [S7].
- Ramadan, Eid and National Day reset the grid for their dates; the
  agency names them in the monthly note, and a queue is paused for
  those days by moving posts to fixed times [judgment].

## Per-platform times for one piece

A `scheduledFor` on a `platforms[]` entry overrides the shared one,
and the root `timezone` applies to it. An absolute override (with
`Z` or an offset) ignores `timezone` [S8]. Use this for the
grid's staggered times: Instagram 19:30, TikTok 20:00, YouTube
20:30 from one reel.

## Verify

1. After creating a post, read `scheduledFor` in the response. It
   must equal the grid time minus four hours, in UTC.
2. The checker (`scripts/check-zernio-plan.mjs`) converts every row
   to UTC and flags rows more than 15 minutes from the grid time.
3. At the slot, open the live post (the playbook's step) and compare
   its posted time with the grid.

## Failure modes

- Leaving the default `UTC` [S8].
- Typing the grid in the client's local time and the queue in UTC.
- A queue created during a test with `America/New_York` copied from
  the docs example [S7].
- Using the offset `+04:00` in one call and `Z` in the next, then
  reading a mixed log.
