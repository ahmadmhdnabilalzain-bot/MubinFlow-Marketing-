# TikTok: video, photo mode, profile

Verified: 2026-12-14

TikTok's consumer Help Center pages (profile photo, uploading, video
length) were tried on 2026-12-14 and render only the menu, no article
text, so they stay unread. The figures below come from the developer
Content Posting API and the ads help page, both read 2026-12-14; an
in-app upload may allow more. Re-check in the app.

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
- Via the API (read 2026-12-14 [S14402]): up to 35 photos, title 90
  and description 4,000 UTF-16 runes, a cover index, and optional
  auto-added music. The in-app limits may differ; test them. Test
  method: paste a long caption in the composer and read the counter,
  then repeat with Arabic text; record both results with the date.

## Caption and flags (API) [S14401]
- Video caption: 2,200 UTF-16 runes, re-read 2026-12-14 [S16608]. An emoji or
  an Arabic letter in a supplementary plane can count as two runes, so a
  caption near the cap may be cut; stay 10 percent under [judgment: the page
  gives the count, not the margin].
- Hashtags and mentions are parsed from the caption by spaces or new
  lines, so a hashtag glued to Arabic text without a space is lost.
- Duet, Stitch and comment switches are forced off where the creator's
  own privacy setting says so; the API cannot override them.
- An AI-generated flag exists and adds a visible label. When it is
  required and what counts: [AI labels](ai-content-labels.md). Paid
  creator posts: [creator partnerships](creator-partnerships.md).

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
  separate right-to-left set for Arabic, read again 2026-12-14
  (page last updated June 2026) [S35][S16606]. Use the same files
  to place text on organic video; the caption and buttons occupy
  the bottom and right [S35][judgment].

## Failure modes
- A 4096-pixel master wastes upload time; 1080 x 1920 is enough for
  a phone screen [judgment].
- API-posted videos over the account's limit are trimmed in the app
  without warning to the scheduler [S39].

## API publishing limits [S14401][S14403]
- Read 2026-12-14. Each access token is limited to 6 requests per
  minute on the post endpoints.
- A client that TikTok has not audited can post private-only; the
  lock lifts after an audit. Plan the audit lead time into a launch.
- File upload in chunks: each chunk 5 to 64 MB, the last up to 128 MB
  so no tail is under 5 MB; 1 to 1,000 chunks; sent in order with a
  Content-Range header; 206 until the last chunk, then 201 [S14403].
- A video under 5 MB goes whole; one over 64 MB must be chunked.

## Traps
- The scheduler says "posted" while the post is private because the
  client is unaudited. Check the live account, not the tool.
- Chunk maths: the chunk count rounds down, so a 50,000,123 byte file
  at 10 MB chunks is five requests, the last carrying 10,000,123
  bytes [S14403].
- Safe-zone files are for ads; organic overlays differ by region.
  Preview on a phone before approval [judgment].

## Choosing
- Product demo with a voice-over: video 1080 x 1920 H.264 MP4, 30 to
  45 seconds, 60 at most [judgment]. Not photo mode; no motion to show a
  process.
- Menu, price list or lookbook: photo mode, up to 35 images, cover
  chosen by index. Not for anything that needs timing or sound sync.
- Arabic caption with English hashtags: put a space before each
  hashtag; keep the caption under about 2,000 runes [S14401].
- Many clients through one tool: ask early whether the tool's client
  is audited; if not, test with the client's own app flow or the client
  posts it. Not worth promising scheduled public posts before then.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S39] [S35]
[S14402] [S14401] [S14403].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
