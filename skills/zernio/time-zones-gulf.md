# Time zones and the UAE week

Verified: 2026-12-14

## When to read

Before any `scheduledFor`, and whenever a post went out at a time
the client did not expect. This is the most common silent error in a
scheduling run.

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
2. The checker (`scripts/check-zernio-plan.mjs`) flags a row more
   than 15 minutes from the calendar's time, given as `calendarAt`.
   The product's post door refuses the same row and sends nothing.
3. At the slot, open the live post (the playbook's step) and compare
   its posted time with the grid.

## Behaviours that bite

Read from the vendor's page on 2026-12-14 [S14605]:

- A time in the past is not queued: it publishes in the same request.
  A grid row typed with last month's date goes live at once. The
  checker flags any row earlier than the moment of the run. The
  product's post door refuses such a time, and a time with no offset,
  with the reason, and sends nothing.
- Responses give `scheduledFor` and `publishedAt` in UTC with `Z`;
  convert for the client's note, never store the converted text back.
- A queue slot is wall clock: an 18:00 slot in `Asia/Dubai` stays
  18:00 local all year, and because the UAE has no clock change its
  UTC instant never moves. A slot in a zone with daylight saving
  would shift by an hour twice a year; this is why the queue's zone
  is never copied from a docs example.
- A name that is not an IANA zone (`Asia/Dubay`) returns `400
  Invalid timezone provided`, checked only when `scheduledFor` is
  set; on queue slots it is `invalid_field_value` with `param:
  timezone`. A typo on a post without a time passes unseen until
  the first scheduled one fails.
- On a day when a zone skips or repeats a wall-clock hour, the stored
  instant can be an hour off; the vendor says to send `Z` or an
  offset on those days. Dubai has no such day, so the rule matters
  only for a client who schedules in a visitor's zone: refuse that
  and convert to `Asia/Dubai` first.

## Choosing

- Zone name or `+04:00`: the name for a grid that is read by people
  (logs show 19:30 Gulf); the offset for a one-off that must not move.
  Not both in one integration.
- Per-platform time or one shared time: a per-platform override only
  where the audience peaks differ; a single shared time is easier to
  audit and is right for four posts a week on one platform.
- Queue or explicit times: explicit times when the client approved
  each date; a queue only for evergreen content with no date in the
  copy (see [scheduling and queues](scheduling-and-queues.md)).
- Ramadan: shift the whole grid with explicit times for the month;
  a queue's weekday slots do not know the fasting day [judgment].

## Failure modes

- Leaving the default `UTC` [S8].
- Typing the grid in the client's local time and the queue in UTC.
- A queue created during a test with `America/New_York` copied from
  the docs example [S7].
- Using the offset `+04:00` in one call and `Z` in the next, then
  reading a mixed log.
