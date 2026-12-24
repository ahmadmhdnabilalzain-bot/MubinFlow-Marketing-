# YouTube Data API v3: quota and cost planning

Verified: 2026-12-10; quota page re-read 2026-12-14 [S14309]

## Use this when

Before any YouTube pull, to cost it in units, and when a call
returns `quotaExceeded`. YouTube is not billed in money here:
a Google Cloud project has a daily allowance of units [S12].

## The allowance

- A project that enables the API starts with 10,000 units a day for
  all methods other than `search.list` and `videos.insert`; those
  two have their own buckets of 100 calls a day each, each call
  costing 1 [S12].
- The daily quota resets at midnight Pacific Time [S12]. In the
  UAE that is 11:00 or 12:00 the next day depending on the US
  daylight-saving period (UTC-8 or UTC-7 against UTC+4); do not
  plan a run at "the start of the day" in Dubai.
- Every request, valid or not, costs at least 1 unit [S12].
- Each page of a paged method costs the method's price again [S12].
- The June 2026 change moved the API to granular quotas, starting
  with `videos.insert` and `search.list`; other methods stay in
  the shared bucket; more quota is requested through the Quota
  Extension Form [S23]. A guide written before June 2026 saying
  "search costs 100 units of 10,000" is out of date.
- `videos.batchGetStats` (added 3 June 2026): takes up to 50 ids, with
  part names contentDetails, id, snippet and statistics, and has its
  own bucket of 10,000 calls a day and 600 a minute, apart from the
  shared units [S23] (read 2026-12-10 on the batchGetStats reference
  page).

## Cost per method (units)

From the quota calculator [S12]:

- 1: `channels.list`, `videos.list`, `playlistItems.list`,
  `playlists.list`, `commentThreads.list`, `comments.list`,
  `subscriptions.list`, `activities.list`, `videoCategories.list`,
  `i18nLanguages.list`, `i18nRegions.list`, `channelSections.list`,
  `videos.getRating`.
- 5: `liveChatMessages.list`. 50: `captions.list`,
  `liveChatModerators.list`. 200: `captions.download`.
- Writes cost 50 or more (insert, update, delete, rate); the
  public-figures pulls here do not write (publishing and replies on a
  client's own channel are `packages/connect-youtube`).
- `search.list` and `videos.insert`: 100 calls a day each [S12].

## Planning arithmetic

- One channel snapshot with its latest 50 films: `channels.list`
  (1) + `playlistItems.list` page of 50 (1) + `videos.list` for
  50 ids (1) = 3 units. 100 channels = 300 units, 3 per cent of a
  day. [S12][S17][S18][S20]
- 200 films from one channel: 4 pages + 4 `videos.list` calls + 1 =
  9 units.
- Comments: `commentThreads.list` at up to 100 threads a page: 1 unit
  a page [S21]. 5,000 comment threads = 50 units.
- Search: a day holds 100 `search.list` calls in total for the
  project [S12]. Spend them on queries nothing else answers.
- Rule: a single job over 1,000 units, or any `search.list` batch
  over 20 calls, goes to the managing director with the figure before it
  runs; the client is shown no cost (4bn). [judgment]

## Keys and OAuth

- A project must have the YouTube Data API enabled and
  credentials; methods that need user authorisation use OAuth 2.0
  [S13].
- Public data (a channel by `id` or `forHandle`, videos by `id`,
  public playlists, public comment threads) works with an API key
  [S17][S18][S20][S21].
- OAuth is required for `mine`, private data, held-for-review
  comments, and owner-only parts [S17][S18][S21]. A client's own
  analytics need their sign-in: `packages/connect-youtube` reads daily
  views, watch time, average view duration, likes, comments, shares
  and subscribers (`figures.ts`); impressions, click-through and
  revenue were not found there.

## Quota extension and audits

More quota, and some uses (analytics apps that derive metrics or
store statistics), need a quota extension request; from 1 June
2026 audited developers with analytics use cases can ask for
permission to create additional metrics or store statistics
[S24]. Nothing in the product has this approval; assume none.

## Failure modes

- `quotaExceeded` (403): stop for the day; retrying costs units
  too [S22][S12]. Report what was read and what was not.
- Loops over a channel list with `search.list` to find handles:
  burns the 100 a day in minutes. Use `channels.list forHandle`.
- Paging `search.list` for volume: each page is a call in the
  100.
- Assuming an unused key is a fresh quota: the quota belongs to the
  Cloud project, shared by every key in it.

## Read again on 2026-12-14

The quota page [S14309] still gives: 10,000 units a day for all
endpoints except `search.list` and `videos.insert`, each of which has
its own bucket of 100 calls a day at 1 per call; any request, even an
invalid one, costs at least 1; each extra page costs again; reset at
midnight Pacific Time; read-style list methods cost 1; caption
download costs 200, insert 400, update 450; writes such as comment
insert or channel update cost 50. The page does not mention
`videos.batchGetStats`; its limits come from its own reference page
(above), so re-read that page before relying on them [S14309].

## Choosing

- Many channels, public stats only: `channels.list` with up to 50
  ids per call (1 unit), then `playlistItems.list`; never search.
- Channel from a name typed by a client: `channels.list` with
  `forHandle` (1 unit); `search.list` only when no handle exists and
  then once per name, from the 100-call bucket.
- Many video ids: `videos.list` with 50 ids per call, or
  `videos.batchGetStats` where it fits (own bucket).
- Comment study of 3 videos: `commentThreads.list` at 100 per page;
  cost is small, the limit is the terms (youtube-terms-errors.md).
- Client's own watch time: the Analytics API with the owner's
  sign-in (`packages/connect-youtube`); revenue is not read.
- Need more than 10,000 a day: shrink the job first, then the quota
  extension form; never spread keys across projects to get round it.

## More traps

- Planning against the midnight-PT reset from Dubai: a morning run
  after 11:00 or 12:00 UAE time starts on a fresh allowance, one
  before it does not.
- Testing with invalid requests: each still costs a unit.
- Treating 100 search calls as 100 queries: a second page is another
  call.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
