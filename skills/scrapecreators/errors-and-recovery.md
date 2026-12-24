# Errors and recovery

Verified: 2026-12-10

## The codes

- 400: bad parameter, missing field, or an unsupported value (YouTube
  `sortBy` outside relevance and popular; LinkedIn jobs filters that
  are unavailable; a cursor page of 12 or more on a 1-to-11
  endpoint; a `cache_max_age` outside the five values). Not
  charged where documented. Fix the request; do not retry as is.
  [S1][S3]
- 401: key missing or wrong. Stop; tell the managing director.
  Never print the key. [S1]
- 402: out of credits. Stop the batch, report spend to the
  managing director; only the owner buys more. [S1]
- 403: the public source blocks the resource: age-restricted YouTube
  video, Instagram age gate, TikTok room access, Rumble comments
  behind sign-in. Usually uncharged. Record as a state; do not
  retry. [S1][S3]
- 404: not found or unavailable. On Instagram, three different
  404 messages (private, restricted, unavailable) are different
  states. [S1]
- 422: Instagram post-count when only an estimate exists and
  `allow_estimated` is not true; uncharged. [S3]
- 429 and timeouts: not documented as a vendor limit (none is
  enforced); a 429 may come from a network edge. Wait 90 seconds, retry
  once. [S1][judgment]
- 500 and 503: server or upstream failure; try later; usually
  uncharged. `require_play_counts` turns a missing counter into an
  uncharged 503. [S1][S3]

## Costs on failure

- Many failures cost 0 credits, but not all: the Instagram HTTP 200
  placeholders cost 1; an empty profile-videos page costs 1; a
  timed-out call that the provider finished may have charged. [S1][S3]
- Read `credits_charged` on every call.

## Decision table

- Instagram handle returns 403 "age restricted": record
  "age-gated, not read"; try nothing else.
- Instagram handle returns 404 "unavailable" or "restricted":
  confirm the handle spelling with a search call once, then record.
- TikTok profile returns no videos: try the creator's `region`
  once; then post-by-URL for known posts. [S8]
- Comments return empty on a post with many comments: record
  "empty page"; try `sort=all` on Facebook; accept ~90 per cent
  success on Instagram and retry once. [S3]
- Facebook video search times out: wait, retry once with a 45
  second timeout. [S3]
- LinkedIn post comments absent: not available beyond a preview.
  [S3]
- Google-indexed search empty: say "not indexed"; do not infer none
  exist.
- A cursor from one response rejected on another: restart from
  page one with fixed filters. [S8]

## Retrying safely

1. Retry only network errors, 500, 503 and documented transient
   restrictions; once, after a pause; at most twice per call.
2. Never loop on a charged empty result.
3. Save the failing request (without the key) in the run record, so
   the vendor or a re-run can reproduce it.

## What to send the vendor

Exact URL, endpoint, region, sort, cursor and the response; whether
the item opens in a logged-out browser and in which country. No key.
[S8]

## Choosing

- A post missing from a profile feed: keep the last known record and
  look it up by URL; do not mark it deleted [S17452].
- A page of results that looks short: retry within a small budget and
  deduplicate; retries can cost credits, even empty ones [S17452].
- A region-blocked post: the lookup may still work by id; the
  browser block is a separate fact [S17452].
- Not suited: erasing a campaign post from the report because one
  feed response lacked it [S17452].
