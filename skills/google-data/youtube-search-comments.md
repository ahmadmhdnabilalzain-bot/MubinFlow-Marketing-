# YouTube search, comments, captions and other reads

Verified: 2026-12-10

## Use this when

You need to find videos by topic, read what viewers say, or reach
parts of the API beyond the channel chain. Check youtube-quota.md
first: search is scarce.

## search.list

`GET https://youtube.googleapis.com/youtube/v3/search` [S19].

- `part=snippet` is the only value to use [S19].
- Filters on the page: `q`, `type`, `order` (`date`, `rating`,
  `viewCount`, `relevance`, `title`, `videoCount`),
  `publishedAfter`, `publishedBefore` (RFC 3339), `channelId`,
  `regionCode`, `relevanceLanguage`, `videoDuration` (`short`,
  `medium`, `long`), `videoCaption`, `videoDefinition`,
  `videoEmbeddable`, `videoSyndicated`, `videoLicense`,
  `videoType`, `videoCategoryId`, `eventType`, `location` with
  `locationRadius`, `safeSearch`, `topicId`, `channelType` [S19].
- Cost: its own bucket of 100 calls a day per project, 1 each
  [S12][S23]. Plan on a handful a day, not a library.
- Measured on 2026-12-10: `q=dubai restaurant`, `type=video`,
  `regionCode=AE`, `maxResults=50` returned 12 pages of 50 and a
  13th of 1: 601 items, then no token [measured]. So a query's
  depth is about 600, and each page is one of the 100 daily
  calls. `pageInfo.totalResults` read 1,000,000 on every page: it
  is a placeholder, not a count [measured].
- A search result points to a video, channel or playlist and has
  no persistent data of its own [S13]: it returns ids and
  snippets, not statistics. Follow with
  `videos.list` (1 unit for up to 50 ids) [S18].
- To list a channel's own videos do not search: use the uploads
  playlist (youtube-channels-videos.md).

Decision rules:

- Use search only for questions nothing else answers: "what films
  rank for this phrase in the UAE" with `regionCode` `AE` and
  `relevanceLanguage` `ar` or `en`. [judgment]
- Re-running the same search later can differ; record the date.
- Do not use `order=viewCount` as "the most popular on YouTube";
  it is the most viewed among matches.

## commentThreads.list

`GET .../youtube/v3/commentThreads` [S21].

- Exactly one filter: `videoId`, `allThreadsRelatedToChannelId`,
  `id` (up to 50) or `postId` (limited pilot) [S21].
- `maxResults` 1 to 100, default 20; `order` `time` (default) or
  `relevance`; `textFormat` `html` (default) or `plainText` [S21].
- `searchTerms` limits threads by text; not with `id` or
  `order=relevance` [S21].
- `part` values: `id`, `replies`, `snippet`. A thread's `replies`
  holds only some replies; to read all replies use `comments.list`
  with `parentId`: it returned all 17 replies of one thread in one
  call [S21][measured].
- `pageInfo.totalResults` is the count in the current response,
  not the total threads [S21]. Never quote it as the comment count;
  use the video's `statistics.commentCount`.
- Measured: 8 pages of 100 threads were returned for one popular
  video without the token ending, so depth is at least 800
  [measured]. `maxResults=101` was clamped to 100; an unknown
  video id gave 404 `videoNotFound`; `order=relevance` with
  `searchTerms` gave 400 `processingFailure` [measured].
- API key is enough for public published threads; held-for-review,
  members-only and unlisted-video comments need OAuth [S21].
- Errors: `commentsDisabled` (403) when comments are off or when
  `id` is combined with `searchTerms`; `processingFailure` (400)
  when `order=relevance` is combined with
  `allThreadsRelatedToChannelId` or `searchTerms` [S22].
- Cost 1 unit a page [S12].

Comment text is user content and personal data in places. Read it
for themes; do not store comment text beyond the refresh limits
(youtube-terms-errors.md), and never put a commenter's name or
handle in a client deck.

## Parts of the API the product cannot use

- `captions.list` costs 50 units and `captions.download` 200
  [S12]; download needs the video owner's OAuth. Do not plan a
  transcript pull through the API. Get captions from the film's
  owner or from the file.
- Analytics and Reporting APIs (impressions, watch time, revenue,
  audience geography) are separate services behind the owner's
  consent [S24 treats them as Authorized Data]. Ask the client
  to export from Studio.
- `activities.list`, `subscriptions.list`, `playlists.list`,
  `videoCategories.list`, `i18nRegions.list`, `i18nLanguages.list`
  cost 1 unit each [S12].
  `videoCategories.list` gives category ids for search filters.
- `videos.list chart=mostPopular` with `regionCode` (default `US`)
  and `videoCategoryId`; since 21 July 2025 it reflects the
  Trending Music, Movies and Gaming charts, not a general trending
  list [S18][S23]. Do not use it as a UAE trend signal.

## Failure modes

- Burning the 100 searches in a loop over handles.
- Quoting `totalResults` from comments as a comment count [S21];
  for search it read 1,000,000 on every page [measured].
- Reading thread `replies` as complete.
- Comment pulls on a client's film with comments disabled: handle
  `commentsDisabled`, report "comments off".

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
