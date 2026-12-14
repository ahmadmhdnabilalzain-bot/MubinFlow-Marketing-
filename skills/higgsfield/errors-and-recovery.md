# Errors and recovery

Verified: 2026-12-14 (errors page re-read; unchanged)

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

## Choosing

- Retry, change, or stop, by code: retry unchanged only on 423, 429,
  409, 5xx and a lost reply (same key); change the body on 400 and 422;
  stop on 401, 403 and 404 and report.
- A second `failed` on the same body: do not make a third try; shorten
  the prompt, lower the resolution tier or drop a reference, and log
  which. A fresh key for a changed body is right; a fresh key for the
  same body is how a double charge starts.
- `nsfw` on a clean brief: swap the reference picture first, reword
  second; never loop. If the brief truly needs the image, tell the
  account manager the model will not take it.
- 403 with a balance message: stop and tell the managing director's
  queue; the agent never tops up (owner decision).
- 423 near a deadline: switch model only if
  [choosing a model](choosing-a-model.md) names an equal; otherwise
  wait and say so.

## Traps

- Treating 422 on a retry as a server fault: it usually means the key
  was reused with a changed body, or `Hf-Expires-After` differs from
  the first call.
- Parsing the error message to decide: the vendor says not to.
- Counting a `failed` as spend: failed and `nsfw` requests are not
  charged and any reserve is refunded; a cost line for them is wrong.

## What the pages do not say

- How long a queued request can wait, and any hard timeout on a
  running one: not found. Measure and set a per-model timeout.
- The content rules behind `nsfw`: not found.
- A catalogue of `error` strings on `failed`: not found; treat the
  text as free text.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
