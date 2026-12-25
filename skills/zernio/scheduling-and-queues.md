# Scheduling and queues

Verified: 2026-12-13

## When to read

When the month's grid is entered, moved or checked. It turns the
agency's grid (day, time, platform, piece) into calls.

## Map

For fixed times, read "A fixed time". For slots, read "Queues". For
approval and bulk, read their headings. For moves, read "Moving a
post".

## A fixed time

`scheduledFor` is ISO 8601. A value with `Z` or an offset is an
absolute instant. Without one it is the local wall-clock time in the
request's `timezone`, so 9:00 stays 9:00 across clock changes [S8].
A `scheduledFor` on one `platforms[]` entry overrides the shared one
for that platform; the root `timezone` still applies to it unless
the override has `Z` or an offset [S8].

- Default for the agency: one entry per platform, each with its own
  `scheduledFor` in the grid's own words ("19:30"), and
  `timezone: "Asia/Dubai"` on every request. See
  [time zones](time-zones-gulf.md).
- Why per entry: the grid gives Instagram 19:30 and TikTok 20:00 for
  the same piece [S8][judgment].

## Queues

A queue is weekly slots on a profile: each slot has `dayOfWeek` (0 is
Sunday, 6 is Saturday) and a 24-hour `time`; the queue has a `name`
and its own `timezone`, independent of the post's [S7][S8].

- Create: `POST /v1/queue/slots` with `profileId`, `name`,
  `timezone`, `slots`. Read: `GET /v1/queue/slots?profileId=...`;
  `all=true` lists every queue on the profile [S7].
- Queue a post: `POST /v1/posts` with `queuedFromProfile` and no
  `scheduledFor`; it takes the next free slot, and each further post
  the slot after [S7].
- A profile can have several queues; the first is the default [S35].
- A queue is per profile, not per platform. One slot is one time for
  every platform entry in a post. Posting Instagram and TikTok at
  different times from one piece needs per-entry `scheduledFor` or two
  queues [S7][S8][judgment].
- A `queue_slot_conflict` (`409`) on a move means the new time is
  taken by another post in the queue [S11].

Decision rule:
- Default: fixed `scheduledFor` per entry. The agency's grid names
  exact times and reasons, and the client sees them before the first
  post ([scheduling playbook](playbook-schedule-a-month.md)).
- Use a queue when the client supplies many evergreen pieces with no
  date, and the slots are the grid's UAE overlay hours or "own best
  hours" [judgment].
- Trap: a queue whose `timezone` was left at UTC. Every slot then
  fires four hours early in the UAE [S8].

## Approval before publishing

`requiresApproval: true` with `scheduledFor` saves a post as
`pending_approval`; it never publishes until reviewed. Approve
schedules it; if its time has passed it publishes within a couple of
minutes; reject returns it to `draft` [S9][S35].

Use for the client's right to veto: the month's grid goes to the
client, who has 48 hours (4ft); the product then approves the items
the client released. A post approved after its slot goes out late,
so approve before the slot's day [S9][judgment].

## Bulk

`POST /v1/posts/bulk-upload` takes a CSV [S35]. Run the checker on
the rows first.

## Moving a post

`PUT /v1/posts/{postId}` moves a `scheduled` post; a published post
can only change its recycling config [S9]. A moved post keeps its
other fields. Log the move with the reason (client change, news,
failure) in the publishing log.

## Safe-stop

For a news stop ([crisis](playbook-schedule-a-month.md#safe-stop)):
list scheduled posts, then move them to `draft` with `PUT` and
`isDraft: true`. The lifecycle page says update accepts `scheduled`
posts and that `isDraft` wins over `publishNow` and `scheduledFor`,
but shows no example of this exact call: run it on one test post
first [S14620][judgment]. A post whose copies are unpublished becomes
`cancelled`, editable and reschedulable like a draft [S14620]. Delete
removes the Zernio record with no webhook [S9]. Never delete a
published post's record to take it down; unpublish where supported.

## Failure modes

- A queue and a fixed time mixed on the same profile; the queue's
  next slot then collides with a hand-placed post [S11].
- A scheduled post on an account that later disconnects: it becomes
  `cancelled` and fires `post.cancelled` [S9].
- A past `scheduledFor` by a day: it publishes at once, like
  `publishNow` [S9].
