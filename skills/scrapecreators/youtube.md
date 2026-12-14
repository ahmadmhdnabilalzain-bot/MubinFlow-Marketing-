# YouTube

Verified: 2026-12-10

Public, logged-out YouTube. Age-restricted videos return 403
("This video is age restricted"). [S11]

## Endpoints

- Channel `GET /v1/youtube/channel`: `channelId`, `handle` or `url`;
  `subscriberCount`, video and view counts as text, join date, tags,
  linked accounts, country, email when public, store link. 1 credit.
  [S10]
- Channel videos `GET /v1/youtube/channel-videos`: `channelId` or
  `handle`, `sort` latest or popular, `continuationToken`,
  `includeExtras` (like and comment counts and description; the
  vendor says the error rate is higher with it). [S3]
- Shorts, playlists, lives, community posts and channel search have
  their own endpoints. [S2]
- Video or short `GET /v1/youtube/video`: `url`, `language`.
  Title, description, `viewCountInt`, `likeCountInt`,
  `commentCountInt`, `publishDate`, duration, genre, keywords,
  chapters, `isPaidPromotion`, `isMadeWithAI`, `aiDisclosure`,
  caption tracks, `most_replayed` graph when YouTube shows it,
  `watchNextVideos`. 1 credit. [S11]
- Transcript `GET /v1/youtube/video/transcript`: the transcript of a
  video or short. [S2]
- Search `GET /v1/youtube/search`: `query`, `uploadDate`, `sortBy`
  (relevance or popular only; other values give 400), `type`
  (plural: videos, shorts, channels, playlists), `duration`,
  `region`, `continuationToken`, `includeExtras`. [S3]
- Hashtag search, typeahead, trending shorts, video sponsors. [S2]
- Comments `GET /v1/youtube/video/comments`: `url`, `order` top or
  newest, `continuationToken`. "Limited to approximately 1,000 top
  comments or 7,000 newest comments". `publishedTime` is "a
  best-effort ISO timestamp calculated from YouTube's relative
  label". [S12]

## Counting rules

- `viewCountText` is display text; use `viewCountInt`. Subscriber
  counts are rounded by YouTube (2.75M); do not compute precise
  growth below the rounding step.
- `ownerByline.subscriberCountText` is as displayed, not exact; the
  legacy `channel` object can mix uploader and artist on merged music
  channels: use `uploader` for who uploaded, `ownerByline` for who is
  shown. [S11]
- `isMadeWithAI` is YouTube's disclosure, not detection; auto-dubbed
  audio alone does not set it. `isPaidPromotion` is the creator's
  declaration. [S11]
- Views per day = `viewCountInt` divided by days since `publishDate`;
  compare with the same channel's uploads of similar age
  (recipes-trends.md).

## Craft

1. Channel health in three credits: channel, one `channel-videos`
   page latest, one popular. The two orderings show cadence and what
   works.
2. A competitor video that wins: video call for chapters, captions and
   keywords; transcript for the hook (the first 15 seconds)
   [judgment].
3. Comment mining: `order=newest` for what the audience says now,
   `top` for what they agree with; stop at the stated caps.
4. Public YouTube data also has an official API (YouTube Data API
   v3, see the google-data pack in the product); use that for a
   client's own channel, since it gives owner-only analytics through
   YouTube Analytics and this API does not.

## Failure modes

- 403 age-restricted; 404 removed or private; empty
  `captionTracks` means no captions, not no speech.
- `most_replayed` is null when the video is new, small or ineligible;
  YouTube does not publish thresholds. [S11]
- The vendor's open-source downloader is not a hosted service; this
  API returns metadata and caption URLs, not video files. [S11]

## Choosing

Re-read 2026-12-14 [S17454]: video details cost 1 credit when live
and 0 on a cache hit within `cache_max_age`; the `language` field is
a preference.

- Tracking a known video's counts: Video Details on a schedule, with
  a cache age matching how fast the figure moves.
- Finding videos: channel or search endpoints, then Details.
- Captions: the transcript endpoint, not a scrape of the page.
- Not suited: assuming a localised title is the original; pass
  `language` and check.
