# The post request, field by field

Verified: 2026-12-13

## When to read

Before building any `POST /v1/posts`, and when a post lands in the
wrong state. Platform detail is in the per-platform files.

## Map

For the body, read "Anatomy". For which status a post gets, read "The
status you get". For per-platform options, read "Settings that win".

## Anatomy

One request targets one or more accounts [S9][S15].

- `content`: the shared caption.
- `mediaItems[]`: `{type, url, altText?}`; `type` is `image`,
  `video`, `gif` or `document`, inferred from the extension if
  omitted [S14]. Alt text on an image is cut at 1,000 characters
  [S20].
- `platforms[]`: `{platform, accountId, customContent?,
  platformSpecificData?, scheduledFor?}`. One entry per target;
  list the same account twice to publish a feed post and a Story in
  one request [S20].
- `customContent`: the caption for that entry only. Needed whenever
  one platform's limit is lower (see [captions](captions-and-first-comment.md)).
- `scheduledFor` and `timezone`: see
  [scheduling](scheduling-and-queues.md) and
  [time zones](time-zones-gulf.md).
- `queuedFromProfile`: the profile id; the post takes the next free
  queue slot [S7].
- `requiresApproval: true`: the post waits in `pending_approval`
  until reviewed [S9][S35].
- `isDraft: true`: saved only; wins over `publishNow` and
  `scheduledFor` [S9].
- Header `Idempotency-Key`: see [errors and retries](errors-and-retries.md).

## The status you get

- `publishNow: true`: publishes inside the request. `201` when every
  target published, `207` when at least one failed. A `207` is a
  2xx, so branch on the code or `post.status`, never on "did it
  throw" [S9].
- `scheduledFor` set: `scheduled`. A time in the past publishes at
  once, like `publishNow` [S9]. The product's post door refuses one,
  so it is never sent.
- `queuedFromProfile`: `scheduled`, with `scheduledFor` from the next
  free slot [S9].
- Nothing set: `draft`. This is the quiet failure: a post meant for
  the queue that was created with no schedule field never posts
  [S9][judgment].
- Later states: `publishing` (transient), then `published`,
  `partial` or `failed`; `cancelled` when the account was
  disconnected or every copy was unpublished [S9].

## Settings that win

Per-platform options go in `platformSpecificData` on the entry; the
root-level `tiktokSettings` and `facebookSettings` objects also
exist. When both are set the entry's value wins [S15]. Read the
platform page for the accepted fields; send only the fields the
client's approved plan names.

## What you may do in each state

- Update: `draft`, `scheduled`, `failed`, `partial`, `cancelled`. A
  published post can only change its recycling config [S9].
- Delete: any state except `published`; it removes the Zernio record
  with no webhook [S9].
- Retry: `failed` and `partial`, failed targets only [S9].
- Unpublish: `published`, `partial`; supported on Threads, Facebook,
  X, LinkedIn, YouTube (permanent), Pinterest, Reddit, Bluesky,
  Google Business and Telegram [S9]. Not on Instagram or TikTok:
  the client takes those down in the app (send them the link, in the
  app and by e-mail) and it is logged.
- Edit published text: X (Premium, one hour), Facebook, LinkedIn,
  YouTube, Pinterest, Google Business and others. No edit API on
  Instagram, Threads, TikTok, Snapchat, WhatsApp, Bluesky [S9].
- Recycling a post is not offered on YouTube or TikTok [S35].
  Default: the agency does not recycle; each slot is a new,
  signed-off piece [judgment].

## Bulk

`POST /v1/posts/bulk-upload` schedules many posts from one CSV [S35].
Default: use it for the month's grid only after the client released
the grid, and run the checker on the same rows first
(`scripts/check-zernio-plan.mjs`).

## Failure modes

- Treating `201` as live. Open the live post at the slot
  ([playbook](playbook-schedule-a-month.md)).
- A `207` swallowed by a client that only checks `ok`.
- Reusing one `customContent` on every entry; the lowest platform
  limit then fails the others' copy, or the longest copy fails the
  shortest platform [S29][S33].
- Deleting a published post's record to "remove" it; it stays live
  [S9].
