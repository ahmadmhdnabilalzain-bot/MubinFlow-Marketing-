# TikTok

Verified: 2026-12-14

## Endpoints

- Profile `GET /v1/tiktok/profile`: `handle` or `user_id`; `user`
  (name, bio, verification, bio link) and `stats` (`followerCount`,
  `followingCount`, `heartCount`, `videoCount`). Metadata only, no
  videos. 1 credit. [S3]
- Profile region `GET /v1/tiktok/profile/region`: the account's
  region code, for example US or MX. [S3]
- Audience `GET /v1/tiktok/user/audience`: follower countries,
  26 credits a request. [S3] See the rule below.
- Profile videos `GET /v3/tiktok/profile/videos`: `handle`
  (`user_id` is faster), `sort_by` latest or popular, `region`
  (default US), `include_pinned`, `trim`, `max_cursor`. Returns
  `aweme_list` with `statistics` (`play_count`, `digg_count`,
  `comment_count`, `share_count`, `collect_count`). Each page costs 1
  credit, empty pages included. [S3][S8]
- Video `GET /v2/tiktok/video`: `url` (video or photo), `region`,
  `get_transcript=true` (native captions only, included in the base
  price), `download_media` (10 credits, 1 if no media), `trim`.
  Returns `aweme_detail` with statistics, author, music; a
  no-watermark address when present. [S3]
- Transcript `GET /v1/tiktok/video/transcript`: `url`, `language`,
  `use_ai_as_fallback`, `allow_long_transcription`. [S3]
- Comments `GET /v1/tiktok/video/comments`: `url`, `cursor`, `trim`;
  pages with comments cost 1, empty pages 0. Replies:
  `/video/comment/replies` with `url`, `comment_id` (the `cid`),
  `cursor`. [S3]
- Search: `search/keyword` (`query`, `date_posted` yesterday to
  all-time, `sort_by` relevance, most-liked, date-posted, `region`,
  `cursor`); `search/top` (videos and photo carousels, `publish_time`);
  `search/hashtag` (`hashtag` without `#`, `cursor`); `search/users`;
  `search/suggestions` (autocomplete). [S3]
- Sounds: `song` and `song/videos` take a `clipId` (the id in a
  sound URL); `music_info.user_count` is the count of videos using
  that exact sound, not unique users, and the app's grouped
  "Posts" total is not returned. [S3]
- Trending: `get-trending-feed` (`region` required: it sets the
  proxy; "you will just see the content that isn't banned in that
  region"). Collection videos by collection URL. Followers and
  following lists paginate by `min_time`. Live: `user/live` (1
  credit, errors 0, never infer offline from an error). [S3]
- TikTok Shop: search, shop products (1 credit), product details,
  reviews, user showcase. [S2][S3]

## Pagination and missing posts

- Keep `region`, `sort_by` and `include_pinned` unchanged through a
  cursor chain; changing one means restarting from page one. Do not
  mix cursors from different responses. Deduplicate by `aweme_id`.
  [S8]
- Search endpoints can return duplicates (vendor warning); dedupe by
  `aweme_id`, and for comments by `cid`. Stop at `has_more` false,
  a null cursor or `end_of_pagination`. [S3][S8]
- A profile feed can omit a post whose own URL still works. The
  vendor observed (9 October 2026) a country-blocked post missing
  from a Canadian feed, and identical German requests returning
  different sets. [S8] Rules:
  1. Keep known post URLs and refresh them with the video endpoint.
  2. Use the feed for discovery only; try the creator's country as
     `region`; never treat a missing item as deleted.
  3. Keep the last known record after a failed lookup and retry
     later; do not erase a campaign post.
- `include_pinned=false` removes pinned posts and can leave a short or
  empty page without ending pagination: continue while `has_more` is
  true. [S8]
- Photo or slideshow posts: pass the original `/photo/` URL, not a
  rewritten `/video/` one. Comments work for them. [S8]

## Counting rules

- `play_count` is plays as TikTok reports publicly; likes are
  `digg_count`; saves are `collect_count`. Report them as public
  counts on a date (reading-the-data.md).
- Engagement rate by views = (likes + comments + shares + saves) /
  plays for the same video; by followers needs the profile call.
  Name which one you used.
- A short feed returned by `region` mismatch is a retrieval issue,
  not a performance finding.
- Trend work: compare a video against the same creator's median of
  its last ten, not against the platform (recipes-trends.md).

## When to pay for audience countries

26 credits (52 through a route that doubles) is the price of 26
profile reads. Buy it only when a client decision turns on the
follower country split, for example an Arabic-first brand whose
rival may reach mostly non-UAE followers; one read per rival per
quarter, cached at 30 days [judgment]. Otherwise infer from comment
language and region-tagged search, and say it is an inference.

## UAE notes

- The feed's `region` defaults to US. For a UAE account that returns
  nothing, try `AE`, then the creator's own country, keeping it
  fixed through the cursor chain; success is not guaranteed. [S8]
- Arabic captions arrive as UTF-8; do not strip or transliterate
  them; keep the original beside any English gloss.

## Traps

- Reading a short feed page as "the account posted little": the feed
  can omit posts; count only from tracked post URLs.
- Using `region` as a country filter: it sets the proxy only
  ([S14614]); a UAE creator's posts are not filtered by it.
- Adding `download_media=true` to every video call: 10 credits each
  when media is found; fetch media only for the few the client will
  use, and never keep a creator's video beyond the task's need.
- Counting `user_count` on a sound as unique creators.
- Treating an empty comments page as an error: it costs 0 and ends
  the chain.

## Choosing

- One rival's performance this month: profile (1) plus profile videos
  (1 a page, `sort_by` latest) and a refresh of tracked posts by
  video info; skip comments and transcripts unless the brief needs
  words.
- What people say under a rival's post: comments, 1 credit a page with
  data, deduped by `cid`; read the language mix before quoting.
- What a rival's video says: native captions through `get_transcript`
  (free in the base price) before the AI transcript, which costs 1 to
  10 credits a minute.
- Where a rival's audience lives: audience countries only at 26
  credits and only when a decision turns on it (above); otherwise
  infer and say so.
- A trend: see [trend recipes](recipes-trends.md); not the profile
  endpoints.
- Not suited: person-level tracking of private individuals or minors;
  keep to public business and creator accounts and the terms file.
