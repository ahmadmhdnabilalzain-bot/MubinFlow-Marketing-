# YouTube channels and videos: the figures the product reads

Verified: 2026-12-10

## Use this when

You need a channel's size and recent films with their figures: the
call chain the product's adapter uses (adapter-today.md), and what
each figure does and does not mean.

## The chain

1. `GET https://youtube.googleapis.com/youtube/v3/channels` with
   `part=snippet,statistics,contentDetails` and one filter. 1 unit
   [S17][S12].
2. Read `contentDetails.relatedPlaylists.uploads`: the playlist of
   the channel's uploads [S29].
3. `playlistItems.list` with `playlistId`, `part=contentDetails`,
   `maxResults` up to 50 (default 5), `pageToken` for the next. 1
   unit a page [S20].
4. `videos.list` with `id` as up to 50 comma-separated ids and
   `part=snippet,statistics,contentDetails`. `maxResults` and
   `pageToken` are ignored when `id` is used. 1 unit per call
   [S18].

Done when you hold, per film: id, publish time, title, duration,
views, likes, comments.

## channels.list rules

- Exactly one filter: `forHandle`, `forUsername`, `id`,
  `managedByMe`, `mine`. None or two gives HTTP 400 [S17].
- `forHandle` takes the handle with or without `@` [S17].
  `forUsername` is the old username, not a handle.
- `id` takes up to 50 channel ids in one call: to read 50
  competitors cost 1 unit, not 50 [S17].
- `maxResults` 0 to 50, default 5; `part` is required [S17].
- Valid `part` values: `auditDetails`, `brandingSettings`,
  `contentDetails`, `contentOwnerDetails`, `id`, `localizations`,
  `snippet`, `statistics`, `status`, `topicDetails`. `auditDetails`
  needs a partner's OAuth [S17]. Ask only for what you use.

## Figures and their limits

- Measured on 2026-12-10: `forHandle=YouTube` returned
  `subscriberCount` "46800000", three significant figures, with
  `hiddenSubscriberCount` false [measured]. An unknown handle
  returned 200 with `totalResults` 0 and no `items`, not an error;
  `id` plus `forHandle` returned 400 `incompatibleParameters`; no
  filter returned 400 `missingRequiredParameter` listing the
  accepted filters [measured].
- `subscriberCount` is rounded down to three significant figures:
  1,234,567 shows as 1,230,000. If `hiddenSubscriberCount` is true
  the figure is for the owner only [S29]. Treat it as a band, and
  never compute growth from a rounded figure over short spans.
- `statistics.viewCount` for a channel sums all formats. Since
  31 March 2025 a Shorts view counts when the Short starts to play
  or replays, with no minimum watch time [S23]. The channel and
  video definitions now say a view counts the moment a video
  begins to play, including autoplay and hover play, and includes
  co-views on television [S29][S30]. The revision history
  gives the co-views change as starting 16 November 2026, and
  announces the first-frame rule in an entry dated 27 August 2026
  without an effective date on the page read [S23]. A view
  series that crosses these dates has a break: do not read a jump
  around them as performance.
- `videoCount` is public videos only [S29].
- `statistics.commentCount` on a channel is deprecated and not
  filled [S29].
- Video `likeCount` is the public like count; `dislikeCount` is
  private except to the video owner since 13 December 2021 [S30].
  Do not report dislikes.
- `commentCount` can be absent when comments are off. Absent is
  "not read", never zero.
- `favoriteCount` is deprecated and always 0 [S30].
- `contentDetails.duration` is ISO 8601: `PT15M51S`, `PT1H2M3S`,
  `P1DT...`; live broadcasts with no duration give `P0D`
  [S30]. The adapter turns it to seconds and drops an unreadable
  one.
- `snippet.publishedAt` is creation or upload time for a video
  never published (private, unlisted, members-only) [S30].
- `liveBroadcastContent` on a video returns `live`, `none` or
  `upcoming` [S30].
- Region restrictions: `contentDetails.regionRestriction` allowed
  or blocked lists. A film blocked in the UAE is not seen by UAE
  viewers whatever its views [S30].
- `snippet.tags` are the uploader's keyword tags, up to 500
  characters [S30]; the API does not return Studio analytics.

## Shorts

The API has no "is a Short" field on the pages read. People infer
from duration and an aspect ratio. YouTube Help says Shorts can be
up to three minutes long [S32]; the rule changed over time, so
a film of 61 to 180 seconds can be either. Mark
the classification as inferred and give the rule used (for
example, duration at or under a stated number of seconds), and
never claim a Shorts-only average from it. [judgment]

## Handles for UAE clients

Many UAE brands have an English and an Arabic channel. Handles
are unique; resolve each separately. A channel's `snippet.country`
and `defaultLanguage` are what the owner set [S29], not where its
viewers are. Viewer geography is not in the public API.

## Failure modes

- `channels.list` with the page's URL slug instead of the handle:
  not found. Take the handle from the channel page.
- Using `maxResults` with `videos.list id=`: ignored [S18].
- Asking `videos.list` for 51 ids: 400 `invalidFilters`
  [measured]; the page allows 50, so split [S18]. An unknown id in
  a list is silently omitted: two ids, one bad, returned one item
  [measured].
- `videos:batchGetStats?id=...&part=statistics` answered 200 with
  `viewCount`, `likeCount`, `commentCount` per id [measured]; no
  `favoriteCount`. Its reference page was read on 2026-12-10: up to
  50 ids and its own quota bucket (see
  [YouTube quota](youtube-quota.md)) [S23].
- A channel with an empty uploads playlist: no public films, or
  an invalid channel. Say "no public uploads read".
- Working out an engagement rate (likes or comments over views or
  subscribers) from these figures: the developer policy bars new or
  derived metrics from API data (see
  [YouTube terms and errors](youtube-terms-errors.md)). Report the
  counts as read, dated; take rates for the client's own channel
  from its YouTube Studio analytics instead.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
