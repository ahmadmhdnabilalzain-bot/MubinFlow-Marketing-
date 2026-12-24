# Trend recipes

Verified: 2026-12-14

For the trend analyst. A trend is something rising across independent
accounts, not one big post (reading-the-data.md).

## Sources by cost

- 1 credit a page: TikTok trending feed and hashtag or keyword
  search; TikTok search suggestions; Instagram `search/popular` and
  trending reels (up to 12, under seven days old); YouTube trending
  shorts and search. [S3]
- Best effort only: Instagram hashtag and reel search, X search,
  LinkedIn post search are Google-indexed. [S3]

## Recipe 1: a rising hashtag (about 6 credits)

1. TikTok hashtag search, two pages; Instagram `search/popular` for
   the same topic.
2. For the sample, the age at read of each post and plays per hour
   since posting.
3. Count distinct creators. A hashtag with 20 posts from 3 accounts is
   not a trend.
4. Repeat 7 days later with the same query; compare posts per day and
   distinct creators.
5. Output: "rising" needs both counts up in two reads, a ratio of 2.0 or
   more and a second kind of source agreeing; a ratio from 1.25 with z of
   3 or more is an "early sign"; "flat" or "falling" otherwise.

Caution: TikTok may return duplicate results from search, and `region`
sets only the proxy, it does not filter posts to a country [S3]
[S14614]. Sort locally by `create_time` and dedupe by `aweme_id`
[judgment]; run the same query on the same day each week so the
sort setting cancels out.

## Recipe 2: a sound

1. Song details by `clipId`: `user_count` is videos on that exact
   sound. [S3]
2. Song videos, two pages; distinct creators; follower bands.
3. Check the licence and use rights with the sound-designer before
   recommending a commercial use: TikTok tells businesses to use its
   Commercial Music Library for organic posts, ads and branded
   content, so a trending sound from the general library may not be
   free for a brand account [S14613].
4. Output: sound, count, example posts, caveat.

## Recipe 3: a format

Hook patterns, formats and overlays are the point, not the topic.

1. Pull the top 20 videos on a keyword for the last month.
2. Tag each: hook type (question, claim, demo), length band, text
   overlay, language, presence of a face.
3. Share of each tag among the top 20 and among the bottom 20 of the
   sample; a tag common in the top and rare in the bottom is a lead.
4. Output: three formats with example links and a note on sample size.

## Recipe 4: outlier breakouts in a niche

1. Collect 5 to 8 accounts in the niche; last 10 videos each.
2. Views per day since posting; compare with the account's median.
3. Rank outliers (above 3 times the median) and read the first line
   of the transcript. [S3]
4. Output: breakouts and what they share.

## Recipe 5: search intent

- TikTok search suggestions and YouTube typeahead show phrasing
  people type. [S3] They are not volumes. Pair with the SEO
  specialist's keyword tools for volume.

## Judging a trend before recommending it

1. Is it relevant to the client's category and audience?
2. Is it past its peak? Steep rise then plateau across two reads means
   peak.
3. Can the client make it without a risk (claims, regulated sector,
   religion, sensitivity)? Healthcare clients such as the fictional
   Sahaab Skin Clinic cannot ride a before-and-after trend.
4. Cost and speed to produce versus the half-life of the trend
   (days, not weeks) [judgment].
5. Evidence: n creators, n reads, dates.

## UAE seasonality

Ramadan, Eid, summer, National Day and the shopping festivals move
hashtags and sounds in predictable weeks (uae-use.md). Compare with the
same weeks of last year before calling anything "new".

## Traps

- One viral account counted as a trend: always report distinct
  creators next to post counts.
- A sort that looks like recency: with duplicates and a proxy-only
  `region`, a page of results is a sample, not a ranking.
- A sound count read as popularity among UAE users: `user_count` is
  videos on that exact sound, worldwide.
- Reading a transcript that is absent as "no speech": native
  captions only, so music-only and uncaptioned videos return none.

## Choosing

- A fast answer for a content calendar this week: recipe 4 (outlier
  breakouts, about 10 to 30 credits), which needs one read.
- A claim that something is "rising" in a monthly report: recipe 1
  with two reads a week apart; one read cannot show direction.
- A music pick for a reel: recipe 2, then hand to the sound designer
  for rights before the client sees it.
- A reel format to copy: recipe 3, with 20 videos; below that the
  tag shares are noise.
- Not suited: keyword volume, which is the SEO tools' job; and any
  regulated sector, where the trend test in "Judging a trend" ends it.
