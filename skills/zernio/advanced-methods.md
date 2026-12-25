# Advanced methods: how the best operators run a posting service

Verified: 2026-12-13

## When to read

When designing or reviewing the product's integration: how to be
exact, how not to double-post, and how to see trouble before the
client does. These methods come from Zernio's own engineering
guidance for platforms that post for many customers, and from the
failure modes in the docs.

## Map

Ten methods, each with its source and the failure it prevents. Read
"Build order" last.

## 1. One profile per client, scoped everywhere

Give each customer a profile, connect their accounts into it, post on
their behalf and route webhooks back to the right customer by
profile [S3][S34]. Scope reads with `profileId` so analytics never
cross clients [S34]. Prevents: one client seeing another's data.

## 2. Idempotency key from the grid row

A key per logical post, derived from client, platform, piece id and
slot, stable across reruns [S10][judgment]. Prevents: double-posts
after a timeout, and a duplicate when a month is re-imported.

## 3. One media upload per asset

Upload once, use the address for every platform and slot [S14].
Prevents: a month of the same reel stored four times, and a file
swapped after sign-off.

## 4. Pre-flight with a dry run

For TikTok, `dryRun: true` on the same request returns `canPublish`
per entry without saving a post or taking a slot [S26]. For every
platform, call account health: `canPost`, not restricted [S2][S18].
Run both at queue time and again the day before the slot [judgment].

## 5. Per-entry captions

Write one long caption and a short `customContent` per lower platform
[S29][S33]. Prevents: Threads and X failing at publish time.

## 6. Webhook worker plus reconciliation

Answer fast, dedupe on `id`, process on a worker; list the day's
scheduled posts each morning and compare with the log [S16]
[judgment]. Prevents: a lost event hiding a failed post.

## 7. Per-target status, never the roll-up

React to `post.platform.published` and `post.platform.failed`;
the roll-up waits for the slowest target and TikTok can hold it 48
hours [S9]. Prevents: a late alarm.

## 8. Reconnect before it breaks

Subscribe to `account.disconnected` and run account health each week;
Facebook tokens expire often [S23][S17]. Prevents: a month of
`cancelled` posts [S9].

## 9. Respect the hold, don't fight it

A post past the hourly cap or TikTok's daily cap is held and posts by
itself [S12][S26]. Do not recreate it. Read `deferral` on a held
TikTok leg in v2 [S26]. Prevents: duplicates.

## 10. Own-hours method from `best-time`

From 40 posts on a platform (4wm), `GET /v1/analytics/best-time`
plus the account's own metrics set the next month's slots (under
that, the UAE overlay and "low confidence"); move a slot only on a 20 per
cent gain over five posts [S34][judgment]. Needs the `analytics`
scope; ask for it at intake; it is read-only.

## Build order

1. Profile and scoped connect link.
2. Webhook endpoint and signature check, tested with
   `webhook.test` [S16].
3. Upload, post to a draft, read back.
4. Queue the month with keys, per-entry times and the checker.
5. Reconciliation job and weekly health.
6. Own-hours review at the monthly check.

## What the best operators do not do

- Poll for status when events exist [S9].
- Build a retry loop with no key [S10].
- Share one key and one request id across steps of a workflow [S10].
- Trust the create response as proof the post is live.
