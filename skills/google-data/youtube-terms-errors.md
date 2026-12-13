# YouTube API terms, storage and errors

Verified: 2026-12-10

## Use this when

A call fails, you plan to keep YouTube figures, or a client asks for
a long-run dashboard. The developer policies are the source for the
storage rules [S24]; this file reports them and does not claim any
use complies.

## Storage and refresh

- Do not store statistics retrieved as non-authorised data for more
  than 30 days; the policy's own example is a channel's
  subscriber count [S24].
- A client may store non-authorised data only temporarily and for
  no longer than 30 calendar days, then must delete or refresh it
  [S24].
- Stored data must stay consistent with what the API currently
  holds; reflect view-count and metadata changes quickly [S24].
- Do not aggregate API data, except for channels under one content
  owner and viewable only by that owner [S24].
- Do not download, cache or store copies of YouTube audiovisual
  content, or enable offline playback, without YouTube's written
  approval [S24].
- Do not scrape YouTube applications or obtain scraped YouTube data
  [S24].
- From 1 June 2026 audited developers with analytics use cases may
  apply to create derived metrics or store statistics beyond these
  limits through the quota extension request [S24]. The product has
  no such approval.
- When a user revokes consent, authorised data must be deleted as
  soon as possible and within 7 or 30 calendar days depending on
  the case [S24]; relevant only if OAuth is added later.

The pages read do not address training a model on API data; do
not train on it, and ask counsel. API data is YouTube's; the product
shows it with its date and source and does not claim ownership.

What this means for the product:

1. A pull is a snapshot with a read date. Keep it 30 days at most.
2. A growth chart needs fresh reads at each point; a series built
   from stored old reads past 30 days is outside the policy as
   read. Say so to the lead before promising a trend dashboard.
3. Competitor benchmarks: the "do not aggregate" line makes
   multi-channel aggregates a legal question; ask counsel before a
   public "league table". [judgment]
4. Never save thumbnails or films; link to them.

## Displaying data

Show the date read and the source ("YouTube Data API"). Use image
URLs exactly as returned, over https [S29]. Higher resolution
thumbnails (`fhd`, `qhd`, `uhd`) appear for some videos from
11 September 2026 [S23]; do not assume every video has them.

## Errors (reason, HTTP, what to do)

From the errors page [S22]:

- `quotaExceeded` 403: daily units spent. Stop until midnight
  Pacific; do not retry.
- `rateLimitExceeded` 403: too fast. Wait, retry once.
- `forbidden` 403: not authorised for this data (private, wrong
  filter, or needs OAuth).
- `badRequest` 400 with detail `incompatibleParameters`,
  `invalidFilters`, `invalidPageToken`, `missingRequiredParameter`,
  `unexpectedParameter`: the request is wrong; fix it, do not retry.
- `invalidPart`, `unknownPart`, `unexpectedPart` 400: a `part` the
  method does not accept; check the method's valid parts.
- `invalidRegionCode` 400; `unsupportedLanguageCode` 400 for `hl`.
- `authError` and `expired` 401, `required` 400/401: credentials or
  token; the product's key calls should never see these.
- `channelNotFound` 403 or 404 (by method), `videoNotFound` 404,
  `playlistNotFound` 404: the id is wrong or the item is gone.
- `playlistItemsNotAccessible` 403: private playlist.
- `commentsDisabled` 403, `processingFailure` 400 on comment
  threads (see youtube-search-comments.md).
- `backendError` 503: Google side; one retry after a pause.
- `conflict` 409, `conditionNotMet` 412, `uploadTooLarge` 413:
  write paths; not used.

HTTP 400 on `channels.list` also follows from no filter or two
filters [S17][measured]. The missing-key body was not tested: the
key is added outside the request. Google's other pages show a
missing key as 403 `PERMISSION_DENIED` [S34].

## What to check first when results are wrong

1. Is the quota spent? Look for `quotaExceeded`.
2. Is the filter exactly one? (`forHandle` xor `id` ...)
3. Is the handle right? Open it in a browser, not the API.
4. Is `part` wide enough: `statistics` for counts,
   `contentDetails` for uploads and duration.
5. Are counts hidden or absent: report "not read".
6. Is the channel brand new or the video private: no figures.
7. Does the series cross a view-count rule change [S23]?

## Failure modes

- Keeping a spreadsheet of subscriber counts for a quarter.
- Assuming a "not found" is a ban; it is often a wrong handle.
- Retrying `quotaExceeded`: each retry costs a unit.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
