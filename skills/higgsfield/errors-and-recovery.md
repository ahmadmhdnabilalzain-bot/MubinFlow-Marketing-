# Errors and recovery

Verified: 2026-12-10

Read this when a call fails or a request ends in a bad state. Errors
arrive in two places: the synchronous answer to a call, and the
terminal state of an accepted request [S7].

## Synchronous errors

Most use the FastAPI envelope `{"detail": ...}`; a validation error
may give `detail` as a list. Do not parse the message text to make a
lasting decision [S7].

- 400: invalid parameters or rejected input. Fix the body, then
  retry. Also what a cancel returns once a job has started [S7][S5].
- 401: missing or bad credentials. Do not retry; fix the key [S7].
- 403: insufficient balance, or an expired or disabled key (`code`
  `api_key_expired` or `api_key_disabled`). For balance, retry only
  after funds are added; the owner tops up, the agent never does
  [S7][S110].
- 404: request or model not found for this account. Check the id,
  the endpoint spelling and whether the account has the model [S7].
- 409: the request is still running (for example a delete while
  queued or in progress). Retry after it finishes [S7].
- 422: validation failed, or an idempotency key was reused with
  different parameters, or `Hf-Expires-After` is out of range [S7].
  Never mint a new key automatically on a 422 mismatch: decide first
  whether it was a deliberate new generation or a client bug [S11].
- 423: the model is temporarily blocked. Retry later; choose another
  model if a deadline is near [S7].
- 429: the account queue is full (`account_queue_full`) or an
  endpoint limit was hit. Wait `Retry-After`, then resubmit with the
  same key; nothing was created or charged [S7][S8].
- 500: unexpected; retry with backoff [S7].
- 503: model disabled or not ready, or queue admission briefly
  unavailable (`admission_control_unavailable`, retryable). Retry
  later with backoff [S7][S8].

## Terminal failures

- `failed`: the response may carry `error`, for example
  "Generation failed". Not charged; any reserved amount is refunded
  [S7].
- `nsfw`: moderation refused the input or the output. Not charged
  [S7][S5]. The pages do not list the rules; see what to do below.
- `canceled`: only before processing; refunded [S9].

## Recovery rules

1. Ambiguous timeout, network error or 5xx on submit: repeat the same
   endpoint and body with the same `Idempotency-Key` [S7][S11].
2. Status call fails: retry the GET with backoff and jitter, with a
   maximum attempt count and a total deadline [S7].
3. 4xx on submit: change the request. Retrying unchanged is wrong
   except 429, 423 and 409 [S7].
4. `failed` once: one retry with a new key and the same body is fair;
   two failures in a row on the same body means the body is the
   cause. Simplify (shorter, lower tier, fewer references) before a
   third try [judgment].
5. `nsfw` on an innocent brief: the cause is usually a reference
   picture (skin, a swimsuit, a child, a recognisable public figure)
   or a prompt word. Remove or replace the reference first, then
   reword. Never loop it: repeated tries only repeat the refusal
   [judgment].
6. Record `X-Correlation-ID` (present on every response) with the
   `request_id` and give both to support [S7].
7. Report failures in plain words: what was asked, which model,
   what the platform said, what was changed and what it cost (zero
   for failed and nsfw) [S7].

## What the pages do not say

- How long a queued request can wait, and any hard timeout on a
  running one: not found. Measure and set a per-model timeout.
- The content rules behind `nsfw`: not found.
- A catalogue of `error` strings on `failed`: not found; treat the
  text as free text.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
