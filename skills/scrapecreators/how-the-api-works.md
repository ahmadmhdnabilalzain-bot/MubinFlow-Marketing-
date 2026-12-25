# How the API works

Verified: 2026-12-14

Read this first. It holds what is true of every endpoint; the platform
files hold what is true of one.

## The call

- Base address: `https://api.scrapecreators.com`. Every endpoint is a
  `GET` with query parameters, except a few that also accept `POST`
  with the same fields as a JSON body (Meta ad searches, company ads,
  Reddit post comments). [S1][S3]
- Authentication: the key goes in the `x-api-key` header, never in
  the address. A key in an address ends up in logs and caches.
  [S1][S3]
- Rate limit: none is enforced; the vendor asks for fewer than 500
  concurrent requests. [S1] Slower is still safer for a client that
  pays per call: set the product's own ceiling (bulk-and-pagination.md).
- Time: some calls take many seconds. Comments with replies may time
  out at 29 seconds. [S3] Facebook video search wants a client timeout
  of at least 30 seconds. [S3] Use 45 seconds as the floor
  [judgment].

## The envelope

Every success carries `success`, `credits_remaining` and
`credits_charged`. [S3] Read all three before using the data:

- `credits_charged: 0` with real data means a cache hit or a free
  page (credits-and-costs.md). [S7]
- `cached: true` with `cached_at` is a copy; the figures are as old as
  that stamp, not as old as the call. [S7]
- A pagination field (`cursor`, `next_max_id`, `max_cursor`,
  `continuationToken`, `has_more`) says whether more exists. Its name
  differs by endpoint (bulk-and-pagination.md).
- `success: true` does not mean "found". Confirmed states such as an
  age-gated or restricted Instagram profile return `success: true` with
  an `error` field and a 403 or 404 (errors-and-recovery.md). [S1]

## The cache

- Add `cache_max_age` with one of `1d`, `3d`, `7d`, `14d`, `30d`.
  A copy that young or younger is returned free with
  `"cached": true`; anything else is a live scrape at the normal
  price. Another value returns 400. On an endpoint without cache
  support the parameter is ignored. [S7]
- One cache per resource: the cache key is the endpoint plus the
  parameters that identify the resource, so a 1-day and a 30-day
  request read the same copy. [S7]
- The cache is shared and warms itself: when a team stores responses,
  its live reads refresh the copy even without `cache_max_age`. [S7]
- Rule of use: profiles and counts that decide a monthly report take
  `7d`; a post being tracked through a campaign takes `1d`; a
  one-off audit takes `30d` and says so in the record [judgment].
- Fresh data needs no `cache_max_age`: omit it and the call is live
  and charged.

## Status codes

- 200 success; 400 bad parameter or missing field; 401 key missing or
  wrong; 402 credits ran out; 403 the public source blocks the
  resource (for example an age-restricted video); 404 not found;
  500 server error, try later. [S1]
- Detail and recovery: errors-and-recovery.md.

## What the vendor logs

- By default the vendor saves request parameters and full responses
  in the team's request history, and writes new responses to the
  shared cache. [S4]
- Team owners and admins can turn either off in Settings, Data
  Storage. Basic usage (endpoint, status) is still logged; reads from
  existing cache still work; nothing already saved is deleted;
  requests are not anonymised and diagnostic logs may still hold
  inputs. [S4]
- Consequence: a query that names a client's rival is stored with the
  vendor unless storage is off. Treat query text as non-secret and
  leave client names and briefs out of it (terms-and-privacy.md).

## Account endpoints

- Credit balance, request history, daily usage and most-used routes
  exist as account endpoints. [S2] Read the balance before a batch and
  after it; the difference is the real spend.
- Credits are shared by a team; the key belongs to a team. [S6]

## Versions inside the path

- The same job can exist as `v1`, `v2` and `v3` (TikTok profile
  videos is `v3`; Instagram posts is `v2`; Instagram comments is
  `v2`). [S2] Use the newest listed in the catalogue; an old version
  keeps its contract but is not improved.
- The vendor says status codes, fields, types, messages and credit
  behaviour are part of the contract and are not changed silently on
  an existing version. [S1] The October 2026 note shows the limit:
  the Instagram profile error paths still changed behaviour and were
  announced afterwards. [S1] Re-read the changelog before relying on
  an error shape.

## Not covered by the API

- Private accounts, stories of private accounts, direct messages,
  logged-in feeds, a client's own analytics, and anything behind a
  login. The vendor uses public logged-out sources only. [S3]
- A post count shown inside an app after login can differ from the
  public one (reading-the-data.md).

## Choosing

- Cache window: `cache_max_age` 7 days or more for slow-moving
  profiles; none (or a short window) for a post tracked this week;
  never serve the live proof from cache.
- Trimmed or full responses: `trim=true` for lists and counts; the full
  body only when a field the trimmed one drops is needed.
- Retry on a 5xx: once after a pause, at most twice, with the
  45-second timeout (errors-and-recovery.md); no retry on a 4xx,
  which will not change.
- Store the answer or the figures: figures with the day read and the
  endpoint; store full bodies only where the data-storage and privacy
  rules in [terms and privacy](terms-and-privacy.md) allow it.
- Not suited: using the API for anything private, logged-in or
  personal beyond the task; it returns the public view only.

## Traps

- A different `region` or `sort_by` in the middle of a cursor chain
  breaks it; restart from page one [S17452].
- Never mix cursors from different responses [S17452].
- Video Info passes `region` only to its primary source; its fallback
  does not receive it [S17452].
- `language` on YouTube is a preference, not a guarantee [S17454].
