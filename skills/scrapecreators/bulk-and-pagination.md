# Bulk and pagination

Verified: 2026-12-14

## The cursor names

Keep the cursor exactly as returned, with the same filters, and never
combine cursors from two responses.

- Instagram: posts `next_max_id`; reels `max_id`; comments and
  replies `cursor`; hashtag and reel search `cursor` or `page`, 1 to
  11; tagged posts `cursor` until `has_more` is false. [S3]
- TikTok: profile videos `max_cursor` with `has_more`; keyword search
  `cursor` (string or a legacy number; stop on null); hashtag, top
  and song videos `cursor`; comments `cursor` until
  `end_of_pagination`; followers and following `min_time`. [S3][S8]
- Facebook: posts and group posts `cursor`, 3 a page; reels `cursor`
  and `next_page_id`, 10 a page; photos need both; comments
  `cursor` with a fixed `sort`. [S3]
- X: search `cursor` 1 to 11, null at the end; replaying
  `cursor=null` is uncharged; user tweets has no cursor (one window
  of about 100). [S3]
- YouTube: `continuationToken` everywhere; comments are capped at
  about 1,000 top or 7,000 newest. [S12]
- LinkedIn: company posts `page` 1 to 7; job search `cursor` as the
  next offset to 990; post search cursor 1 to 11. [S3]
- Reddit: `after` for posts, `cursor` for comments. [S3]
- Meta ads: `cursor`; switch to POST with the same body when the
  cursor gets too large. [S3]

## Stop rules

1. The cursor is null, absent or empty, or `has_more` is false.
2. The oldest item on the page is older than the task's `since`
   date. Feeds are newest first except where noted (X user tweets
   and TikTok `popular` are not time ordered).
3. The page limit in the table above.
4. The credit or call ceiling for the task.
5. A page of duplicates only: stop; the source is looping.
6. Two consecutive failures: stop and report (errors-and-
   recovery.md).

Set `complete` true only for rule 1 or 2. Rules 3 and 4 give a
partial read and the record says so.

## Deduplicate

- By stable id: Instagram `code` or `id`, TikTok `aweme_id`, TikTok
  comment `cid`, Facebook `post_id` or `id`, YouTube video `id`, Meta
  `ad_archive_id`. Sorting and `search` endpoints repeat items;
  TikTok warns about it. [S3]
- Keep the latest `readAt` and keep the earlier count in a history
  list; counts move.

## Concurrency and timing

- The vendor sets no rate limit and asks for under 500 concurrent
  requests. [S1] A client on a small plan should run far fewer:
  start at 4 concurrent calls, never more than 10, and one per
  account per page [judgment].
- Client timeout 45 seconds; a timed-out call may still have been
  charged by the provider: check the balance, do not repeat blind.
- Sleep 90 seconds after an HTTP 429, then
  one retry.

## Batch design

1. Input list: handle or URL, platform, window, page ceiling.
2. Per item: first page with `trim=true` where offered and
   `cache_max_age` set; keep going only while the stop rules allow.
3. Cap: items x pages x credit cost under the budget;
   print the cap before the first call.
4. Order: cheapest and most informative first (profile before posts,
   posts before comments); a failed account does not block the rest.
5. Persist after every page: id, endpoint, params, credits, day,
   cursor. A crash must be resumable from the last cursor.
6. Report: items finished, items partial (with reason), credits
   spent, credits remaining.

## Worked example

Weekly watch of four fictional rival cafes for Rimal Roastery:
Instagram posts, since 7 days, ceiling 2 pages each, budget 12
credits. Each account's first page holds the week
in most cases; stop rule 2 ends it. Spend 4 to 8 credits; the second
page is paid only for a prolific account. The record for an account
that hit the ceiling says "partial: ceiling reached, oldest item 3
days old", never "posted 12 times".

## Traps

- Resuming a cursor tomorrow: cursors can expire and depend on the
  same filters; restart from page one and dedupe by id.
- A fixed concurrency of 500 to "go faster": the vendor says stay
  below 500 and keep it steady; timeouts under 30 seconds cut off
  answers still coming; failed calls cost nothing but waste time.
- Paging YouTube comments to the end for sentiment: the cap is about
  1,000 top or 7,000 newest, so a sample is all there is.
- Counting a stop on "date reached" as complete when the feed is not
  time ordered (X user tweets, TikTok popular).

## Choosing

- Whole feed or a window: a window (`since` the client's period) for a
  report; the whole feed only for a first baseline, within the credit
  ceiling.
- Parallel or serial: serial per cursor chain (each page needs the
  last cursor); parallel across handles at a steady, low concurrency
  for the agency's volume.
- Cache or fresh pages: cache for rivals read monthly; fresh for the
  client's tracked posts.
- Stop and report or continue past a duplicate page: stop; a looping
  source is a fault to name, not data.
- Not suited: pulling comments to the end for a count; use the
  displayed total with its caveat.
