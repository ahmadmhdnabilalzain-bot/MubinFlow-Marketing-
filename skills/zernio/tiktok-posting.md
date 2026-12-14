# TikTok through Zernio

Verified: 2026-12-13

## When to read

When a video or photo carousel goes to TikTok, a post stays
`uploading`, or a TikTok post fails. Connect rules are in
[connect per platform](connect-per-platform.md).

## Map

For the request, read "Required fields". For privacy, read "Privacy
and the lane". For covers and photos, read their headings. For caps
and the check call, read "Caps and the dry run".

## Required fields

- Every post needs media; no text-only posts [S25].
- `tiktokSettings` must carry `content_preview_confirmed: true` and
  `express_consent_given: true`; TikTok requires both [S25].
- `privacy_level` must be one of the values TikTok reports for that
  creator. Call `GET /v1/accounts/{accountId}/tiktok/creator-info`
  first; it returns `privacyLevels`, `postingLimits` (with the
  `maxVideoDurationSec` and the interaction toggles) and the
  commercial-content types the account can disclose [S26].
- Interaction toggles `allow_comment`, `allow_duet`, `allow_stitch`
  follow creator-info: a toggle shown `enabled: false` cannot be
  turned on [S26]. Photo posts set duet and stitch to null [S26].
- Video: 3 seconds to 10 minutes, MP4, MOV or WebM, up to 4 GB.
  Caption up to 2,200 characters [S25].
- Moderation is stricter through the API than in the app [S25].

## Privacy and the lane

- A Business-app account (every new connection) publishes a video
  public only; any other level is rejected. The only route to a
  non-public video is a Creator Inbox draft. Photo posts keep every
  level the creator allows [S25].
- A developer-app account (an older connection) gets the creator's
  allowed levels but shares an app-wide cap on how many distinct
  accounts can direct-post in 24 hours; the post then fails with
  "TikTok direct posting is at capacity right now" [S25][S26].
- Decision rule: reconnect any older account through the Business
  app before the first scheduled post; `reconnectAccountId` keeps
  its history [S25]. Default for the UAE client: public posts only.

## Covers

- `video_cover_timestamp_ms` picks a frame. `video_cover_image_url`
  (JPG, PNG or WebP, up to 20 MB) replaces it; use the same ratio as
  the video, or Zernio skips the stitch and falls back to the
  timestamp [S26].
- Business-app accounts skip the stitch and pass TikTok the rehosted
  address, falling back to the timestamp if none is given [S26].

## Photo carousel

- Up to 35 photos: JPEG, PNG or WebP, 20 MB each. Photos and videos
  cannot be mixed [S25][S26].
- `content` becomes the title, 90 characters with hashtags and links
  stripped. The full caption goes in `description` (4,000
  characters) [S26].
- `photo_cover_index` picks the cover; `auto_add_music` adds music
  [S26]. Use `auto_add_music` only if the client has cleared it.

## Commercial content

`commercialContentType` is `brand_organic` (the creator's own
brand) or `brand_content` (a paid partnership) [S26]. A post that
promotes the client's own business is `brand_organic`. The wider
disclosure rule belongs to the compliance pack.

## Caps and the dry run

- Business-app accounts: 15 videos and 15 photo posts per rolling
  24 hours, counted apart. A post past the cap is held, not failed,
  and publishes when a slot frees. In v2 the leg shows `deferral`
  with `reason: "tiktok_daily_cap"`, `queuePosition` and
  `estimatedPublishAt`, and `account.rate_limited` fires once with
  `reason: "daily_cap"` [S26].
- TikTok's own limit fails with "You have created too many posts in
  the last 24 hours via the API" [S26].
- `dryRun: true` on the same request returns `200` with
  `canPublish` per TikTok entry; it saves no post and claims no
  slot [S26]. Default: dry-run every TikTok entry at queue time.

## Drafts and asynchronous results

- `tiktokSettings.draft: true` delivers to the creator's Creator
  Inbox instead of publishing. Needs `video.upload` and TikTok app
  31.8 or later on the phone. A draft video larger than 1080 x
  1920 shows "An error occurred"; a file with its `moov` atom at the
  end hangs. Remux with `ffmpeg -i in.mp4 -c copy -movflags
  +faststart out.mp4` [S26].
- A TikTok entry stays `uploading` while TikTok processes it; the
  post can stay `publishing` for up to 48 hours. The public address
  arrives later with `post.tiktok.url_resolved` [S9]. Do not log a
  TikTok post as live until that event or a manual look.

## Failure modes

- Missing `content_preview_confirmed` or `express_consent_given`.
- A privacy level picked from memory, not from creator-info [S26].
- A non-fast-start file sent as a draft [S26].
- Reading `uploading` as failure and retrying; a retry can duplicate
  [S9][judgment].
- Using `auto_add_music` on a brand post with unlicensed sound.
