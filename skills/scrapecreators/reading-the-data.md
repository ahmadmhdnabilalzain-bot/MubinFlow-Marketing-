# Reading the data

Verified: 2026-12-10

A figure from this API is a stranger's view of a public page on one
day. State it that way.

## Label every figure

Platform, handle or post, the metric as the platform calls it, the day
read (`readAt`), the endpoint, and whether it was served from cache
(`cached_at`). A cached copy up to 30 days old is a different claim
from a live read (how-the-api-works.md). [S7]

## Metric traps

- Instagram plays are Instagram-only; the app may show Instagram plus
  Facebook; the public count can be lower without being stale. [S9]
- Facebook reel views from lists are rounded; precise views need the
  post call and are "not guaranteed". [S3]
- TikTok `user_count` for a sound counts videos on that exact sound,
  not people, and not the app's grouped total. [S3]
- YouTube subscriber and view figures arrive as rounded display text
  next to integers; use integers for ranking, text for quoting. [S10]
- LinkedIn reactions and comment counts are public previews; no
  comment pagination on a post. [S3]
- X views exist per tweet; likes and views come from different
  counters and update at different times [judgment].
- Saves and shares are mostly missing on public reads (Instagram,
  Facebook list); TikTok gives `collect_count` and `share_count`.
  Never fill a missing metric with 0 or an estimate; name it.
- Comment totals are not retrievable rows: a displayed total can exceed
  what paging returns. [S8]

## Missing is not absent

- A post missing from a TikTok feed can still be live; a one-off
  failed lookup is not deletion. Keep the last known record and
  retry later. [S8]
- Instagram restricted, age-gated and unavailable accounts return
  distinct 403 or 404 states; none proves deletion or the reason.
  [S1]
- Empty search results from Google-indexed endpoints (Instagram
  hashtag and reel search, X search, LinkedIn post search) mean "not
  indexed", especially for fresh posts. [S3]
- Empty email results: "not proof that no address exists". [S13]
- Zero ads in a library: a library coverage fact first
  (ad-libraries.md).

## Sampling traps

- X user tweets are the most popular, not the latest. [S3]
- Threads shows the last 20 to 30 posts. [S3]
- Pinned posts distort a small sample: exclude them where the
  endpoint allows (`include_pinned=false` on TikTok) or drop the
  oldest three [judgment].
- A feed page of 3 (Facebook) is too small to compute a rate; use at
  least 9 posts and say n.
- Survivorship: a rival's feed shows what they kept. Deleted posts
  are invisible.

## Ratios and thresholds

- Engagement rate by followers: (likes + comments) / followers,
  per post, then the median of the last 10 to 20 posts. Name the
  denominator. Public benchmark figures vary by source and year; cite
  a source for any benchmark or call it your own comparison
  [judgment].
- Compare a rival with itself first (median of its last ten posts),
  then with peers of a similar follower band, then with the market.
- A single post more than 3 times the account's median is an outlier;
  report it separately and do not average it in [judgment].
- Minimum evidence for a "trend": at least three independent accounts
  or posts over at least two weeks [judgment].
- Do not rank accounts differing by under 10 per cent on one
  metric from public counts alone [judgment].

## Time

- Stamps are UTC unless the endpoint says otherwise; Instagram gives
  `created_at` ISO and `taken_at` Unix; YouTube comment times are
  computed from relative labels. [S12] Show Gulf time (UTC+4, no
  daylight saving) in reports for UAE clients.
- Compare posts by age at read: views at 48 hours, not lifetime
  views of a post from last year.

## Staleness

- Use `cache_max_age` to cap age; record `cached_at`.
- A weekly report built from 7-day cache is up to two weeks old for
  a Monday post: shorten to 1d for the final pull, or accept and
  say so.

## What to say when the data cannot answer

Say which figure is missing, why (private, gated, not exposed,
rounded, not indexed), what would answer it (the client's own
insights, an automated re-read, a different endpoint), and what
you can say meanwhile.

## Choosing

- Counts for a post: record the retrieval time with the number; counts
  are real-time public values [S17453].
- A figure that disagrees with the app: check the platform's
  definition before judging the data [S17453].
- A missing field: treat as unknown, not zero.
- Not suited: comparing a cached count with a live one without noting
  the cache age [S17451].
