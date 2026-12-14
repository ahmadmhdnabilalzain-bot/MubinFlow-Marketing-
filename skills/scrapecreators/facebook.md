# Facebook

Verified: 2026-12-14

Public pages, public groups and public reels only. Facebook
returns less per call than Instagram or TikTok; budget for it.

## Endpoints

- Page `GET /v1/facebook/profile`: `url`; optional
  `get_business_hours`, `include_gated_profile` (limited public
  fields for gated or age-restricted pages). Returns category,
  address, email, phone, website, services, `priceRange`, rating,
  `likeCount`, `followerCount`, `talkingAboutCount` (nullable) and
  the page's Ad Library status with `pageId`. 1 credit. [S3]
- Page posts `GET /v1/facebook/profile/posts`: `url` or `pageId`,
  `cursor`; at most 3 posts a page. Items: text, url,
  `reactionCount`, `commentCount`, `publishTime`, video links, top
  comments; link shares carry `link_attachment`. [S3]
- Page reels `GET /v1/facebook/profile/reels`: `url`, `cursor`,
  `next_page_id`; up to 10 reels a request. `view_count` comes from
  Facebook's public badge and is rounded: 27K becomes 27000, not an
  exact count. No likes, comments or shares in the list. [S3]
- Single post or reel `GET /v1/facebook/post`: one `url` per call,
  not a batch; adds `like_count`, `reaction_counts`, `comment_count`,
  `share_count` and, when exposed, a more precise `view_count`.
  `get_transcript=true`, `allow_long_transcription`. Use the
  `/reel/` URL returned by the reels list. [S3]
- Comments `GET /v1/facebook/post/comments`: `url` or `feedback_id`
  (much faster; it comes from the post call), `sort` most_relevant
  (default, can filter comments) or all, `cursor`; keep the same
  `sort` on every page. Replies: `/post/comment/replies` with the
  comment's `feedback_id` (not its id) and a fresh `expansion_token`
  from a `sort=all` read. [S3]
- Photos: `profile/photos` (needs both `next_page_id` and `cursor`).
  Events: `profile/events`. Search videos: `search/videos` (native
  public video and reel search, results not exhaustive, timeout 30
  seconds or more, empty pages cost 1). [S3]
- Groups: `group` (About page: privacy, member counts, rules, admins
  when exposed); `group/posts` (3 posts a page; `sort_by`
  CHRONOLOGICAL by default, TOP_POSTS, RECENT_ACTIVITY,
  CHRONOLOGICAL_LISTINGS). [S3]
- Answers: `facebook/answers` returns a public Answers topic page's
  Meta AI summary and cited excerpts (1 credit). [S3]
- Marketplace and events: marketplace search, item and location
  lookups (about 24 listings a page, 1 credit including an empty
  filtered page); event search and details. [S3]
- Ads for a page: Meta Ad Library endpoints (ad-libraries.md).

## Cost model for a page study

- Profile 1, posts 1 per 3 posts, reels 1 per 10, comments 1 per
  page (page size is not fixed in the docs: measure on a first
  call [judgment]).
- A 30-post study of one page is therefore about 10 credits for
  posts, plus 3 for reels, plus 1 for the profile; 28 through the
  doubling route.
- The post call is one credit per post: use it only for the five
  posts that matter (precise views, shares).

## Counting rules

- Page posts give reactions (all types summed) and comments, not
  shares or reach; shares need the post call. [S3]
- Reel views from the list are rounded; from the post call they are
  "more precise" and "exact views are not guaranteed". [S3]
- A reel shown on Instagram and Facebook has separate public view
  counts; do not add them unless the match is confirmed by caption,
  video and date, not by name. [S9]
- `talkingAboutCount` is null when Facebook does not show it; absent
  is not zero.

## Failure modes

- Gated or age-restricted pages: `include_gated_profile=true`
  returns limited fields; say which fields are absent.
- Temporary Facebook restrictions and upstream timeouts return an
  uncharged error on video search; retry once after a pause, not in
  a loop. [S3]
- A comment total can exceed what pagination returns; the count is
  not a promise of retrievable rows. [S3]
- Group posts need a public group; a private group answers not found
  or empty, which is not proof the group is dead.
- Expansion tokens are single-use and go stale; refetch the parent
  page before asking for replies. [S3]

## Craft

1. Start from the page URL, never from a name: a name lookup can
   select the wrong page (the vendor says so for Ad Library
   company lookups). [S3]
2. For posting cadence use three pages of posts (nine posts) and the
   reels list; compute posts per week from `publishTime`.
3. For sentiment, pull comments with `sort=all` on the five most
   engaged posts; `most_relevant` filters.
4. UAE: many rivals post Arabic and English in one caption; keep the
   raw text and tag the language per post (recipes-community.md).
5. Facebook is thin on organic reach data. Pair it with the Meta Ad
   Library read before saying a rival "is quiet on Facebook"
   (ad-libraries.md).

## Choosing

- A rival page study on a budget: profile (1) plus two post pages (3
  posts a page is slow; budget the pages first, see the cost model
  above); skip comments unless the brief asks.
- Reach: never a Facebook view count added to Instagram's; views on
  lists are rounded (27K becomes 27000), so use them as bands.
- Groups and Marketplace: posts of public groups and listings are for
  a stated need only; they hold people; keep text and dates, not
  names.
- Not suited: a claim of "engagement rate" without followers and the
  date read, or of ads from the page feed (use the ad library).
