# Files and retention

Verified: 2026-12-14

Read this to upload a reference, keep an output, or erase a request.

## Upload a reference

Inputs are public HTTPS URLs. If a file is not already at one, upload
it [S10]:

1. `POST https://api.higgsfield.ai/files/generate-upload-url` with
   `{"content_type": "image/jpeg"}` and the `Authorization` header.
   Answer: `public_url`, `upload_url`, `content_type`,
   `upload_headers` [S10].
2. `PUT` the bytes to `upload_url` with every header in
   `upload_headers` (for example `Content-Type` and
   `x-amz-tagging: retention=temporary`). The URL expires after one
   hour; send no Higgsfield credentials to it [S10].
3. Use `public_url` in the model field (`image_url`, `video_url`,
   `audio_url` and the list forms) [S10].
Done when the PUT answers 2xx; an upload is not a paid call
[judgment: the pages show no charge].

## Accepted types

Images `image/jpeg`, `image/jpg`, `image/png`, `image/webp`,
`image/gif`; audio `audio/wav`, `audio/x-wav`; video `video/mp4`
[S10]. The type at upload must equal the type used to create the URL
[S10]. Not listed, so convert first: MP3, AAC, MOV, HEIC, AVIF.
Size limits per file: not found; measure the largest reference you
mean to use before a client job.

## Retention

- Default: seven days after the request finishes [S5][S20].
- Account retention: 1 hour to 7 days, set by Higgsfield on request
  [S20].
- Per request: `Hf-Expires-After: <seconds>`, from 3600 up to the
  account retention; it only shortens; out of range is 422 [S20][S22].
- The clock starts when the request finishes, not when it is made
  [S20].
- The period is fixed at creation; later account changes do not touch
  old requests [S20].
- `expires_at` appears in the status answer and the webhook [S20].
  After it the status still answers but the files are gone [S20].
- Uploaded files and prepared copies of inputs live independently of a
  request and are deleted within seven days [S20].
- Third-party model makers behind a request have their own data
  policies [S20].

## What deletion removes

Delete (or expiry with retention under seven days) removes output
files, stored inputs, the prompt and parameters, and the webhook URL
and secret; it keeps request id, model, status, timestamps, cost and
billing records. At the default seven days the files go but the prompt
and parameters stay with the record [S20].

## Re-read on 2026-12-14 [S14619]

- `Hf-Expires-After` is part of the idempotency fingerprint: a retry
  of the same submit must send the same value, or the key no longer
  matches the first request. Set it in the one place that builds the
  headers, never per call.
- The header applies to generation requests for the models in the
  model reference; it is not a setting of the upload route.
- File size limits are not general: they sit on each model's page
  (the restyle page, for instance, gives 200 MiB for a source and
  64 MiB a picture). Read the page of the model you call.

## Choosing

- Keep or erase: for a client who asked that nothing be kept, send
  3600 and delete after download; for a normal month leave the
  7-day default and archive to client storage on `completed`.
- Upload or a public URL: a URL the client already hosts if it needs
  no login and no redirect; otherwise the presigned upload, which
  makes a Higgsfield-hosted copy that is deleted within seven days.
- A reference that is an MP3, MOV or HEIC: convert to wav, mp4 or jpeg
  first; do not hope the type check passes.
- One master and many expansions: keep the master untouched and log
  each expansion with pixel values; a hash alone cannot show what was
  added.
- Not suited: using the Higgsfield URL as the archive, or as the link
  in a client deliverable, since it dies at `expires_at`.

## Expansion log (outpaint, crop, reframe)

Keep the original file untouched as the master; work on a copy.
For every expansion write one log line next to the file hash:

- source size in pixels (width x height) and the master's hash;
- pixels added per side: left, right, top, bottom;
- result size, the model and route, the request id and the date;
- the original box inside the result (x, y, width, height), so the
  untouched area can be composited back and diffed.

Example: master 1,080 x 1,350; added 1,035 left and 1,035 right,
0 top and 0 bottom; result 3,150 x 1,350 (21:9); original box at
x 1,035, y 0, 1,080 x 1,350. A log without pixel values is not a log.

## Rules for the agent

1. Download outputs the moment `completed` arrives, to client storage;
   never rely on the Higgsfield URL as the archive.
2. Where a client asks that nothing be kept, send `Hf-Expires-After:
   3600` and delete after download. The product's adapter already
   sends 3600 (adapter.md).
3. Never upload a person's photo unless the client has cleared it for
   generation (compliance pack, consent) and the client released it.
4. Webhook retries stop once data is deleted; with short retention
   keep polling as the fallback [S19][S20].
5. Log the `request_id`, endpoint, cost and the stored file hash; the
   file will not be retrievable from Higgsfield later.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
