# How the API works

Verified: 2026-12-14

Read this to submit, track, cancel, delete and read a request. The
shape is the same for every model; only the body differs (read the
model page: catalogue-video.md, catalogue-picture.md).

## Steps for one generation

1. Build the body from the model's own schema. Fields differ by
   model and workflow, and the schemas set `additionalProperties:
   false`, so an unknown field is refused [S14]. Done when every
   required field is present and every enum value is listed.
2. Quote it: `POST /estimate/<endpoint id>` with the same body
   (pricing-and-estimates.md). Done when the quote is inside budget.
3. Make an idempotency key (a fresh UUID, lower case) and store it
   with the job record before sending [S11].
4. Submit: `POST https://api.higgsfield.ai/<endpoint id>` with
   `Authorization: Key <id>:<secret>`, `Content-Type:
   application/json` and `Idempotency-Key` [S3][S4]. Done when the
   answer is `queued` with a `request_id`.
5. Store `request_id` at once; it is the handle for polling,
   cancelling, webhook de-duplication and support [S5].
6. Poll `status_url` (or wait for the webhook) until a terminal
   state [S6]. Done when status is `completed`, `failed`, `nsfw` or
   `canceled`.
7. On `completed`, download every output URL to client storage
   before anything else (files-and-retention.md). Done when the
   bytes are stored and their size is above zero.

## Endpoint and auth

- Base: `https://api.higgsfield.ai`; the endpoint id is the path,
  for example `bytedance/seedance-2.5/text-to-video` [S3].
- Credentials are a key id and a secret from the console, sent as
  `Authorization: Key ID:SECRET`; the legacy `hf-api-key` and
  `hf-secret` headers still work, and new work uses `Authorization`
  [S4].
- Server side only. Never in browser or mobile code, URLs, logs,
  screenshots or support messages; use separate keys for development
  and production and rotate one that may have leaked [S4].
- A bad key is 401 `{"detail":"Invalid credentials"}`. A valid key
  can still lack a model: 404, 423 or 503 depending on its state [S4].

## Request states

- `queued`: waiting; may still be cancelled [S5].
- `in_progress`: started; can no longer be cancelled [S5].
- `completed`: output URLs present [S5].
- `failed`: the response may carry `error` [S5].
- `nsfw`: input or output refused by moderation [S5].
- `canceled`: cancelled before processing started [S5].

The first answer may include `expires_after` (seconds the data is
kept after the request finishes; 604800 is seven days) [S5]. Use the
`status_url` and `cancel_url` returned; do not build them by hand [S5].

## Output shapes

- Picture: `images` is a list of `{url}`; a batch gives several [S5].
- Film: `video` is `{url}` [S5].
- Audio: `audio` and `audios` [S5].
- Some film and 3D jobs return other artefacts (`zip`, `mov`, `jsx`,
  `fbx`, `ply`) [S5]. Read the key the model page names, not a
  hard-coded one.
- Once finished, the status answer has `expires_at`, the time files
  are deleted and URLs stop working [S5].

## Cancel and delete

- Cancel: `POST` the `cancel_url`. Works only while every job of the
  request is queued; success is `202` with an empty body, a started
  job is `400`; a cancelled queued request is refunded [S5][S9].
- Delete: `DELETE /requests/<request_id>` removes the finished
  request's files, prompt and parameters; answer `200` with status
  `deleted`, also when already deleted; `409` while queued or in
  progress; billing records stay [S5].

## Polling

- Start at 2 s, grow by about 1.5 times to a ceiling of 10 s, add up
  to 0.5 s of jitter, and set an application timeout per model [S6].
- Stop for good on 401 (fix the key) and 404 (check the id and the
  account); retry 5xx and network faults with exponential backoff
  [S6].
- Film takes minutes, pictures seconds to a minute: the pages give no
  duration figures [S2]. Measure per model and keep the numbers
  [judgment].
- Keep polling traffic separate from submit concurrency [S8].

## Replay and duplicates

A replay with the same key returns the original `request_id` and a
`queued` receipt even if the job has finished; read `status_url` for
the truth [S11]. A new key is a new generation and a new charge, even
with an identical body [S11].

## Choosing

- One clip or a batch: submit with a key per job and store the
  request id; a batch runs through the pool in
  [limits and queueing](limits-and-queueing.md).
- Poll or webhook: poll (2 s growing to 10 s, jitter) for one test;
  webhook plus slow poll for anything long ([webhooks and
  SDK](webhooks-and-sdk.md)).
- Cancel or delete: cancel only a queued request (refunded); delete a
  finished one when the client asks that nothing be kept; billing
  records stay either way.
- Retry or resubmit: same key for a lost reply; a new key only for a
  changed body (see [errors and recovery](errors-and-recovery.md)).
- Not suited: downloading late; the files die at `expires_at`, so the
  download is part of the job, not a later task.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

Re-read 2026-12-14 [S17430][S17431][S17432][S17433][S17435]:

- A 403 means insufficient balance, not a bad key; a 401 is the key.
- A request above the concurrency limit is queued, not refused; a
  429 `account_queue_full` means the queue itself is full: wait for
  `Retry-After`.
- A 422 on reuse of an idempotency key means the body changed; do
  not mint a new key automatically.
- Poll from 2 seconds up to 10 with jitter; stop on `completed`,
  `failed`, `nsfw` or `canceled`.
- Failed and `nsfw` requests are not charged; a request can be
  cancelled only before processing starts.
- Files are deleted seven days after finishing; save them first.
