# Media: upload, formats, sizes

Verified: 2026-12-13

## When to read

Before attaching any file to a post, and when a post fails with a
media error. Platform ratios and lengths are in the platform files;
this file is the route in.

## Map

For the route, read "Three calls". For limits side by side, read
"Limits table". For the traps, read "Failure modes".

## Three calls

1. `POST /v1/media/presign` with `filename`, `contentType` and, to
   check the cap early, `size`. It returns `uploadUrl`, `publicUrl`,
   `key` and `expiresIn` (3,600 seconds) [S14].
2. `PUT` the bytes to `uploadUrl` with the same `Content-Type` and
   no `Authorization` header; storage answers an empty `200` with an
   `ETag` [S14].
3. `POST /v1/posts` with `publicUrl` in `mediaItems` [S14].

Up to 5 GB per file; a file already on public HTTPS skips the upload
[S14]. One upload per asset, reused for every platform and every
client slot that uses it [S14][judgment].

- Default: upload from the product's own store, not from a client's
  link. A client's link in a cloud drive can expire, ask for a login
  or change before the slot.
- Depart when: the file is already public and permanent (the
  client's own site); then pass the address.
- Trap: scheduling a post a month ahead from a `temp/` `publicUrl`.
  The address is made for the post; test that it still opens at the
  slot, or re-upload the week before [judgment].

## Limits table

| Platform | Image | Video | Source |
|-|-|-|-|
| Instagram | JPEG, PNG, 8 MB | MP4, MOV, 300 MB | [S19] |
| Facebook | JPEG, PNG, GIF, 4 MB | MP4, MOV, 4 GB | [S23] |
| TikTok | JPEG, PNG, WebP, 20 MB | MP4, MOV, WebM, 4 GB | [S25] |
| LinkedIn | JPEG, PNG, GIF, 8 MB | MP4, MOV, AVI, 5 GB | [S27] |
| YouTube | thumbnail 50 MB | many, 5 GB | [S28] |
| Threads | JPEG, PNG, 8 MB | MP4, 1 GB | [S29] |
| Snapchat | JPEG, PNG, 20 MB | MP4, 500 MB | [S30] |
| Google Business | JPEG, PNG, 5 MB | none | [S31] |
| Pinterest | JPEG, PNG, WebP, GIF, 32 MB | MP4, MOV, 2 GB | [S32] |

Instagram stories take up to 100 MB of video [S19]. Facebook
converts WebP to JPEG [S23]; Google Business converts WebP and needs
at least 400 x 300 px [S31].

## Ratios that matter

- Instagram feed images take 1.91:1 to 3:4 at 1080 px wide; make
  1080 x 1350 px. Reels and Stories are
  1080 x 1920 px, H.264 [S22]; a film keeps its own frame rate, 24
  cinematic, 30 to 60 other motion (5ai). All carousel items follow the
  first item's ratio [S20].
- Snapchat expects 9:16 [S30].

## Failure modes

- A Reel or carousel video over the limit returns a generic Meta
  error; Meta's docs do not list the 90-second carousel cap, and the
  message is sometimes "something went wrong" [S22].
- A WebP image sent to a platform that does not take it; export to
  JPEG or PNG before upload [S19].
- A post whose media was replaced after sign-off. The upload id
  belongs in the sign-off record so the file posted is the file
  approved.
- A video with its audio stripped by `muteAudio` is permanently
  silent; the flag cannot be undone after publishing [S21].
