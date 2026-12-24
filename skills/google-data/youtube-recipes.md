# YouTube recipes: benchmarking a channel or a field

Verified: 2026-12-10

## Use this when

A client wants to know where their channel or a competitor's stands.
The API gives public counts only; the recipes say what can and
cannot be concluded. Quota costs are in youtube-quota.md.

## 1. One-channel snapshot

1. Resolve the handle (`forHandle`). Done when the title and
   `customUrl` match what the client confirms.
2. Pull the uploads in the window you need: for a 90-day view,
   page the uploads playlist newest first until `publishedAt`
   passes the window, then `videos.list` the ids (3 to 9 units).
3. Compute on the films, not on the channel total, in a working note
   only: derived figures never go to a client [S14337]:
   - films published in the window, and per month;
   - median views, 25th and 75th percentile views;
   - median likes per 1,000 views and comments per 1,000 views;
   - share of films above 2x the median ("breakouts");
   - median duration and the views of the shortest third against
     the longest third.
4. Report the raw returned figures with the read date and the count
   of films used. Under 10 films, say the sample is too small for percentiles.
   [judgment]

Why medians: one viral film can carry a channel total and a mean
by itself; the median shows the typical film.

## 2. Compare a field of competitors

1. One call reads up to 50 channels by `id` (1 unit) [S17]; get ids
   from handles first (1 unit each).
2. Use the same window for each channel and the same statistic.
3. Normalise: views per film in the window, not channel views or
   subscribers. `subscriberCount` is rounded to three significant
   figures [S29] and a channel's lifetime views mix years. This is a
   derived figure: working note only [S14337].
4. The client table shows the returned counts and the sample size per
   channel; flag a channel with fewer than 5 films in the window.
5. Do not write "market share" or a ranking of "the best channel":
   public figures cannot say that. The "no aggregation" rule
   (youtube-terms-errors.md) applies to a published league table.

## 3. Cadence and consistency

- Upload gaps: the longest gap in days and the median gap.
- Weekday and hour of upload in the client's time zone; say the
  conversion, since `publishedAt` is UTC [S30].
- A steady cadence with falling median views points at packaging
  or topic; a falling cadence points at production capacity.

## 4. Format and language mix

- Arabic, English and bilingual titles perform on different
  audiences. Tag each film by title script (Arabic letters or
  Latin) and compare medians by tag. This is an inference from
  titles, not from audio; `snippet.defaultAudioLanguage` is the
  uploader's setting and is often empty [S30].
- Short versus long: classify by duration and state the rule
  used (youtube-channels-videos.md); compare views per film only
  within the class.

## 5. Reading a film that spiked

1. Check `publishedAt`: a spike on an old film is a re-surfaced
   or externally linked film, not the channel's strategy.
2. Check the view rule breaks (31 March 2025; August and November
   2026 entries) [S23] before comparing years.
3. Read a sample of top comments for the reason (youtube-search-
   comments.md); do not guess.

## 6. What the public API cannot tell you

- Watch time, retention, click-through, traffic sources, audience
  age and country, revenue: Analytics data, owner's consent only.
- Who the viewers are in the UAE: not available. A UAE campaign
  claim from public counts is an inference. [judgment]
- Whether views are paid: not available; unusual view-to-like
  ratios are a hint, not a finding. [judgment]

## 7. The client's own channel

Where the client has connected the channel, the product reads daily
views, watch time and average view duration itself
(`packages/connect-youtube`). Ask for a Studio export for the rest
(last 90 days: impressions, CTR, traffic sources, audience
geography). Combine it with the public snapshot. Say which figures came from
where.

## Failure modes

- Ranking channels by subscribers: rounded, and not engagement.
- Putting a ratio such as comments per view, or "engagement rate",
  from API data in a client report: derived metrics stay in the
  working note [S14337].
- Mixing Shorts and long films in a median.
- Writing a trend from two reads taken a week apart.
- Quoting dislikes: not public [S30].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
