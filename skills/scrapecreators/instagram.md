# Instagram

Verified: 2026-12-10

Public, logged-out Instagram only. Counts are what a stranger's
browser sees (reading-the-data.md).

## Endpoints

- Profile `GET /v1/instagram/profile`: `handle`; optional `region`
  (two letters; "Instagram may still not return the requested
  content"), `trim`, `cache_max_age`. Returns biography, bio links,
  followers, following, verification, business category, contact
  fields when public, recent posts with engagement, related
  profiles. Slower than the rest because it needs several upstream
  requests. 1 credit. [S3]
- Basic profile `GET /v1/instagram/basic-profile`: `userId` only;
  username, name, bio, counts, privacy, type. Faster; use when the
  numeric id is known. [S3]
- Posts `GET /v2/instagram/user/posts`: `handle`; `region` (keep the
  same on every page), `trim`, `next_max_id`,
  `require_play_counts`. Each item: shortcode, media type, caption,
  like and comment counts, play count, media URLs, tagged users,
  `created_at` ISO 8601 UTC and the original `taken_at`. [S3]
- Reels `GET /v1/instagram/user/reels`: `user_id` (faster) or
  `handle`; `max_id`; `require_play_counts`. No captions in the
  list; pinned reels are excluded; use post detail for a caption.
  [S3]
- Post or reel `GET /v1/instagram/post`: `url`; `include_play_count`
  (default true), `download_media` (10 credits), `region`. Caption,
  likes, comments, play count, duration, carousel children,
  `is_paid_partnership`. [S3]
- Comments `GET /v2/instagram/post/comments`: `url`, `cursor`,
  `include_replies` (15 credits). First page has `comment_count`
  including replies. About 90 per cent success is stated. [S3]
- Replies `GET /v1/instagram/post/comment/replies`: `url`,
  `comment_id`, `cursor`. [S3]
- Transcript `GET /v2/instagram/media/transcript`: AI speech to
  text, `transcript_with_timestamp` segments. Costs in
  credits-and-costs.md. [S3]
- Discovery: `search` (native, falls back to Google-indexed results
  and says `source: google`); `search/profiles` (native; only the
  first 10 get enriched); `search/hashtag` and `reels/search`
  (Google-indexed, best-effort, pages 1 to 11, page 12 is a 400);
  `search/popular` (the public topic page, 1 credit);
  `reels/trending` (up to 12 reels, under seven days old, ordered by
  play count, "not Instagram's official global trending ranking").
  [S3]
- Others: `audio/reels` by audio id; `user/tagged-posts` by numeric
  `user_id`; `user/highlights` (up to 10, no pagination) and
  `highlight/detail`; `profile/post-count`; `user/embed`. [S3]

## Errors that look like data

- Age gate on profile: HTTP 403, `success: true`, `age_restricted:
  true`, message "Profile is age restricted", 0 credits. [S1]
- Restricted audience: 404 "Profile is restricted"; unavailable:
  404 "Profile is unavailable on Instagram"; both 0 credits and
  neither proves deletion or an age reason. [S1]
- The older HTTP 200 placeholders for private, restricted or missing
  accounts still exist and cost 1 credit; their JSON `errorStatus:
  404` is not the HTTP status. [S1]
- Posts routes: age gate 403 without the `age_restricted` field;
  private is a 404 reading "Profile is private"; legacy 404 bodies
  ("Posts not found", "Account doesn't exist") are still possible.
  [S3]
- Rule: classify by HTTP status plus `error` plus `message`, never by
  `success` alone; store the class (open, age-gated, restricted,
  unavailable, not found) in the record.

## Counting rules

- Use `play_count` as the main play metric. On the profile endpoint
  `video_play_count` is Instagram's `play_count` and
  `video_view_count` is its `ig_play_count`; they may match or
  differ and both can be null; 0 is a valid count. [S3]
- Play counts are Instagram-only and exclude Facebook views; an app
  can show the sum. In the vendor's check of 29 April 2026: app about
  167,000, public Instagram 76,648, matching Facebook Reel about
  90,000. [S9] Report the public count as "public Instagram plays".
- `require_play_counts=true` makes a missing `play_count` on any
  returned video an uncharged error (503 on reels) instead of a
  paid partial page. Use it for benchmark runs. [S3]
- `edge_owner_to_timeline_media.count` is the account's total posts,
  not the page size, and may be null; then call
  `profile/post-count`. Over 10,000 posts Instagram may show 12K;
  without `allow_estimated=true` that call returns an uncharged 422.
  [S3]
- Pinned posts cannot be detected from order. [S3]
- Time: read `created_at` (ISO UTC); the Unix `taken_at` stays for
  old code. Convert to Gulf time (UTC+4) only for display.

## Craft: choose the cheapest read

1. Benchmark an account's recent output: one `user/posts` page. The
   items already hold likes, comments, play counts and captions; do
   not also call post detail.
2. Reel-only study: `user/reels` with `require_play_counts=true`;
   fetch captions for the top five only.
3. One viral post: `post` with `include_play_count=true`.
4. Hashtag or topic mood: `search/popular` (1 credit) before
   `search/hashtag` (best-effort, Google-indexed, up to 11 pages).
5. Followers and engagement rate: profile (1 credit), then divide
   (likes + comments) by followers for each post; label as public
   engagement rate by followers (recipes-competitors.md).
6. Before a client's own report, prefer the client's insights export
   (the platform's own analytics) for reach, saves and shares; public
   reads give neither saves nor shares [judgment].

## Cheap tells and traps

- Few or zero comments on a post with thousands of likes can mean
  comments are limited or hidden; say so, do not call it low
  engagement.
- A feed page shorter than asked is normal; keep the cursor until it
  ends.
- A hashtag search is Google-indexed: it misses fresh posts, so
  "nothing found" for yesterday's trend is not evidence.
- Do not follow `region` as a filter: it only sets the lookup
  country and the vendor says the content may still not come.
- Story highlights are "the available logged-out list, not a guarantee
  of every highlight on the account", capped at 10. [S3]

## UAE notes

- Handles are Latin even for Arabic brands; many rivals have an
  Arabic and an English account. Search both (uae-use.md).
- Try `region=AE` once for a UAE-only profile that returns nothing;
  the effect is not guaranteed [S3].

## Choosing

Re-read 2026-12-14 [S17453]: the API returns public Instagram plays,
not Facebook views; the app may show the combined total; the vendor
has no combined field and no force-refresh.

- Instagram-only reach: Post/Reel Info with `include_play_count`.
- A reach claim for a client: report Instagram plays, and add a
  matched Facebook Reel count only after matching caption, video and
  date, labelled as two numbers.
- Not suited: telling a client "the API is wrong" when the app shows
  more; the totals differ by definition.
