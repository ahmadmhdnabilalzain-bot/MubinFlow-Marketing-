# Webhooks: knowing a post went out

Verified: 2026-12-14

## When to read

When the product must learn the outcome of a post or the health of
an account without polling, and when a delivery is missing.

## Map

For the contract, read "The contract". For which events, read "Events
the service needs". For verification, read "Verify the signature".
For lost events, read "Dead letters and disabling".

## The contract

| Part | Rule |
|-|-|
| Request | POST, JSON body, `X-Zernio-Event` names the event |
| Your answer | any 2xx within 5 seconds |
| Retries | up to 7 attempts over about 51 hours, then dead letter |
| Duplicates | possible; dedupe on `id` (also `X-Zernio-Event-Id`) |
| Signature | `X-Zernio-Signature`, HMAC-SHA256 of the raw body |
| Limit | 50 endpoints per user |

All from [S16]. Create an endpoint with `POST /v1/webhooks/settings`
(`name`, `url`, `events`, `secret`); Zernio never generates the
secret. Send a test with `POST /v1/webhooks/test`, which delivers
`webhook.test` whatever the events list says [S16].

## Events the service needs

A webhook receives only the events it lists, so list them [S17]:

- `post.published`, `post.partial`, `post.failed`, `post.scheduled`,
  `post.cancelled` for the roll-up [S9].
- `post.platform.published` and `post.platform.failed`: per target,
  the fastest signal; the roll-up waits for every target [S9].
- `post.tiktok.url_resolved`: the TikTok address arrives
  asynchronously; a TikTok entry can hold the roll-up up to 48 hours
  [S9].
- `post.platform.deleted`: a published target was removed on the
  platform (poll-driven, about every 90 minutes per account) [S9].
- `account.connected`, `account.disconnected`, `account.restricted`,
  `account.rate_limited`, `account.recovered` [S17][S18][S26].
- `analytics.synced` after each sync [S34].
- `comment.received` and `message.received`, subscribed at Connect
  on an ads management client's account (LEDGER 4uo): the first is a
  comment on a tracked post, the second a direct message. No other
  DM event is needed; `message.sent`, `message.delivered` and
  `message.failed` report the agency's own answers [S14621][S14625].
  Rules for both: dedupe on `id`, skip own-account authors
  (`author.isOwnAccount`, `message.direction: outgoing`), answer
  within 15 minutes at any hour; a platform with no real-time event
  is polled every 5 minutes ([comments](comments-api.md)).

`publishNow: true` needs no webhook; the create response holds the
results [S9].

## Verify the signature

The signature is the lowercase hex HMAC-SHA256 of the raw body with
the endpoint's secret. Compute it on the raw bytes, compare in
constant time, and reject a mismatch with `400` [S16]. `X-Late-*`
headers carry the same values for old code; read `X-Zernio-*` [S16].

## Handle deliveries

1. Verify the signature; store the event with its `id`.
2. Answer `2xx` at once; process on a worker [S16].
3. Dedupe on `id`; one event can arrive twice [S16].
4. Update the publishing log from the event: target status, address,
   error category [S9].

Retried on `408`, `429`, any `5xx`, a timeout, a connection error and
a `2xx` whose body is an HTML page; any other `4xx` ends delivery on
the first attempt and dead-letters the event [S16]. After a `429`
Zernio also pauses deliveries to that URL for the `Retry-After` time
[S16].

## Dead letters and disabling

After the seventh failure an event goes to a dead-letter queue and
can be redelivered [S16]. Zernio disables an endpoint after 3 days
with no successful delivery that also reached 20 consecutive
terminal failures or failed for those 3 days; one success in the
window keeps it enabled. It never disables an endpoint of a team
using zero content retention, where a failed event is lost [S16].

Rule: a daily reconciliation job lists the day's scheduled posts and
compares them with the log; webhooks are the fast path, not the only
one [judgment].

## Retry clock and the 429 pause

Backoff is exponential from the end of the last attempt: 10 seconds,
1 min 40, 16 min 40, 2 h 46 min, then 24 hours twice, so the seventh
attempt lands about 51 hours after the first [S14604]. Answering
`429`, or `503` with `Retry-After`, shortens the early waits: without
the header attempts 2 to 5 wait 15 s, 1 min, 5 min and 15 min; with
it the first retry waits that long (at least 5 s), no wait passes 15
minutes, and each gets up to 10% jitter [S14604]. After a `429` all
deliveries to that exact URL pause for `Retry-After` (15 s if none,
15 min at most), whichever endpoint they belong to [S14604]. If the
delivery queue refuses an event, Zernio parks it and retries every
minute for up to 24 hours, so it can arrive late, not lost [S14604].

## Envelope and routing

Every event carries `id`, `event`, `timestamp` (UTC, kept on retry),
`profiles`, and `test` or `truncated` when true [S14604]. A payload
over about 125 KB is cut in its longest text; fetch by id [S14604].

- Set the client's id as the profile's `externalId`; every event then
  lists `profiles[].externalId` and routes with no lookup. A
  redelivery replays the `externalId` the profile had at the time
  [S14604].
- `profileIds` on the endpoint limits it to those profiles: pin a
  staging endpoint to a profile of test accounts [S14604].
- The top-level `id` never names an account. Read `account.accountId`
  for `account.*`, `comment.received`, `post.platform.*` and
  `analytics.synced`; read `post.platforms[].accountId` for the
  roll-up events [S14604].
- Events with no profile: `verification.*`, `balance.*`,
  `api.changelog.published`, `webhook.test` and a few others
  [S14604].
- Redeliver from the dead-letter queue works only where content is
  kept; under zero content retention it answers `422` and a failed
  event is lost [S14604].

## Account events

- `account.disconnected`: `disconnectionType` is `intentional` or
  `unintentional`; an unintentional one means a token expired or was
  revoked and the account stays inactive until reconnected [S17].
  Meta's own notices are best-effort, so check account health [S17].
- `account.restricted`: fires once, on the third identical
  account-level failure [S18].

## Failure modes

- A slow endpoint that does work before answering [S16].
- Parsing then re-serialising the body before the signature check.
- No `post.platform.failed`: the first sign of an outage is a client
  asking where the post is.

## Choosing

- Post outcome for a four-posts-a-week client: `post.platform.*`
  events plus the daily reconciliation; the roll-up is for the
  hand-in only.
- One endpoint or several: one, with a worker routing on
  `externalId`; several only to split staging from live by
  `profileIds`, because every URL shares one 429 pause.
- Webhook or polling: webhook for post, account, comment and
  message events; poll only where a platform delivers by polling (X
  comments are not delivered at all) and run it every 5 minutes at
  most [judgment].
- Not suited: a slow database call before the 2xx; queue first.
