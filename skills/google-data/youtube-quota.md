# YouTube Data API v3: quota and cost planning

Verified: 2026-12-10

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
  product does not write.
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
  over 20 calls, is shown to the client with the figure for release
  (release level, LEDGER 4a) before it runs. [judgment]

## Keys and OAuth

- A project must have the YouTube Data API enabled and
  credentials; methods that need user authorisation use OAuth 2.0
  [S13].
- Public data (a channel by `id` or `forHandle`, videos by `id`,
  public playlists, public comment threads) works with an API key
  [S17][S18][S20][S21].
- OAuth is required for `mine`, private data, held-for-review
  comments, and owner-only parts [S17][S18][S21]. The product has
  no OAuth path: say so when asked for a client's own analytics
  (impressions, watch time, revenue are Analytics API data, behind
  the owner's consent).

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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
