# TikTok: video, photo mode, profile

Verified: 2026-12-06

TikTok's own consumer Help Center pages did not load in this
session. The figures below come from the developer Content Posting
API; an in-app upload may allow more. Re-check in the app.

## Video [S39]
- Formats MP4 (recommended), WebM, MOV; H.264 recommended, also
  H.265, VP8, VP9.
- 23 to 60 FPS; 360 to 4096 px on each side; up to 4 GB.
- Duration: every creator can post 3-minute videos; some accounts
  have 5 or 10 minutes; the API sends up to 10 minutes and the app
  may trim to the account's limit [S39].
- Master at 1080 x 1920 (9:16), the same as the ad vertical [S35]
  [judgment].

## Photo mode [S39]
- WebP or JPEG; at most 1080p; 20 MB per image.
- Photo count and caption length in the app: no page gives them
  [unverified]. Test method: paste a 3,000-character caption in the
  app composer and read the counter, then repeat with Arabic text of
  the same length; Arabic and emoji can count differently from
  English, so record both results with the date.

## Profile
- Profile photo and bio limits: not read [unverified].

## Paid creative
- Non-Spark ads: vertical 9:16 at least 540 x 960; video up to 10
  minutes; 500 MB or less; bitrate 516 kbps or more [S35].
- Spark Ads pull the caption from the organic post and show at most
  4 lines, emojis included [S35].
- Full detail is in the TikTok and Snapchat ads file.

## Safe areas
- TikTok publishes downloadable safe-zone files for ads, with a
  separate right-to-left set for Arabic [S35]. Use the same files
  to place text on organic video; the caption and buttons occupy
  the bottom and right [S35][judgment].

## Failure modes
- A 4096-pixel master wastes upload time; 1080 x 1920 is enough for
  a phone screen [judgment].
- API-posted videos over the account's limit are trimmed in the app
  without warning to the scheduler [S39].
