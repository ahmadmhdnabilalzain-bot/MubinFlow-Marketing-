# Files API

Verified: 2026-12-10. Pages: [S5][S4][S1].

## Limits

- Upload when the whole request would pass 100 MB (PDF 50 MB); for
  video the video page says use it above 20 MB total [S5][S4].
- Per file 2 GB; 20 GB per project [S5][S30]. The video page alone lists
  20 GB (paid) and 2 GB (free) per file [S4]; the Files page and the
  caching page, both read on the same day, say 2 GB per file. Plan on
  2 GB; a marketing film is far below it [judgment].
- Files are kept 48 hours, then deleted; you can delete sooner [S5].
- You cannot download files you uploaded; you can download files the
  model made, such as films [S5].
- The API is free of charge in all supported regions [S5].
- File URIs from `v1` and `v1beta` work in both [S5].

## Upload and wait

1. Resumable upload: `POST /upload/v1beta/files` with the start command,
   then upload bytes and finalise (the product adapter does this).
2. Poll `GET /v1beta/files/{id}` until `state` is `ACTIVE`;
   `PROCESSING` means wait (the docs sleep 5 to 10 s); `FAILED` ends it
   [S4][S1].
3. Use `{"type":"video","uri":...,"mime_type":...}` in `input` [S4].
4. Delete the file when done; a client's footage should not sit at
   Google for 48 hours without need (`terms-and-rights.md`) [judgment].

## Inline instead

Inline base64 is fine for requests under 20 MB in total; the video page
lists inline data under 100 MB, the Omni page recommends the Files API
for edits [S4][S1]. Keep inline raw data near 14 MB, since base64 adds a
third [judgment].

## Generated files

- A film made with `delivery: "uri"` is a Google-hosted file you poll
  until `ACTIVE` and download; it needs `store: true` [S1].
- The model-made file also lives 48 hours; download and keep your copy
  at once [S5][judgment].

## Other input routes

Cloud Storage registration (2 GB per file, persistent) and YouTube
addresses (public videos only, preview, up to 10 per request on current
models; free tier 8 hours a day) exist for reading, but Omni does not
accept YouTube [S4][S1].

## Pitfalls

1. Reading a file before `ACTIVE` returns an error or empty answer.
2. A file expires mid-project: re-upload; do not keep ids across days.
3. Large uploads time out on slow links: use resumable and retry the
   chunk, not the request.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17410]: use the Files API above 100 MB for the
whole request (PDF 50 MB); 2 GB a file, 20 GB a project, kept 48
hours; uploads cannot be downloaded back.

- A 20-second client clip for Omni editing: upload, poll until
  `ACTIVE`, delete after use.
- A 2 MB logo as a reference: inline; the Files API adds a poll for
  nothing.
- A 1 GB raw film: do not send it; cut a proxy first, as a file near
  2 GB leaves no room for the prompt.
- Not suited: the Files API as storage. The 48 hour deletion and the
  no-download rule make it a hand-off, not an archive [S17410].
