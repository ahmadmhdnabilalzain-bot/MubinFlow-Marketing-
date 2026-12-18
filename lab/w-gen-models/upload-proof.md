# Upload path: what was proved, at no generation cost (2026-12-18)

Question (4pd): how does a local picture, sound or film reach fal?

## 1. A data address in a url field: accepted

One request, on purpose invalid so that nothing could be made:
`POST https://queue.fal.run/meta/muse-video-2/image-to-video` with
`image_url` a 1x1 png as `data:image/png;base64,...` and **no** `prompt`.

- fal answered `200 IN_QUEUE` (it does not check the body at submit).
- Within 27 ms the status was `COMPLETED`, `inference_time` 0.027 s.
- The result was a validation error naming only `prompt` ("Field
  required"): the data address in `image_url` raised no complaint.
- Nothing was made: no file, no inference time to speak of. fal bills
  by what it outputs; this account's usage page was not readable from
  here, so "no charge" is the expectation, not a read figure.

That one request is the only call made to a fal generation endpoint in
this unit, and it was a mistake of method: I expected a 422 at submit,
as for a bad enum, and fal does not give one. It was not repeated. The
dry run (`dry-run.mts`) uses no network.

## 2. fal's own storage upload: not available here

`POST https://rest.alpha.fal.ai/storage/upload/initiate` answers 401
("expected key_id:key_secret"): the proxy holds the key for
`queue.fal.run` only, and the storage host is not credentialed.

## 3. Decision

The data address is the one path (`fal-upload.ts`): bytes in, type read
from the first bytes (png, jpeg, webp, gif, pdf, wav, mp3, m4a, ogg,
flac, mp4, mov, webm), checked against the field (a sound for an audio
field, a png for a mask), capped (ours: picture 14 MB, sound 25 MB,
film 100 MB, 120 MB a call; fal states no cap for a data address, and
large ones were not tried). Each upload is listed on the job record by
label, field, type, size and sha256, never by file name or address.
