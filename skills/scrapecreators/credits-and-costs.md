# Credits and costs

Verified: 2026-12-10

## What a credit costs

- Packs: Free 100 credits; Freelance USD 47 for 25,000 (USD 1.88
  per 1,000 one-credit requests); Business USD 497 for 500,000
  (USD 0.99 per 1,000); Enterprise from 1,000,000. [S6][S5]
- Purchased credits do not expire; the vendor says it will disclose
  any future expiry before purchase. [S6]
- Sign-up gives 100 free credits; up to 1,200 more can be claimed
  (feedback, a repository star, a review). [S6]
- A credit is one request for most endpoints; some cost more and the
  exact figure is on the endpoint page. [S6]
- Convert to AED only with a stated rate and day; the product's
  money is in AED but the vendor bills in USD [judgment].

## The costs that are not one credit

- Media download (`download_media=true`) on Instagram post, TikTok
  video: 10 credits if media is found, 1 otherwise. [S3]
- Comments with replies on Instagram (`include_replies=true`): 15
  credits when comments return, 0 for an empty page. [S3]
- TikTok audience demographics: 26 credits per request. [S3]
- Google company ads with `get_ad_details=true`: 25 credits per
  request; the plain list is 1. [S3]
- AI transcripts: up to 120 seconds, a flat 1 credit; with
  `allow_long_transcription=true`, every AI transcript costs 10
  credits per started minute, short ones included
  (10 x ceil(seconds / 60)); native captions cost 1 only when
  returned; nothing returned costs 0. [S3]
- Creator email finder: 1 credit when no email is found, 10 when any
  is returned; cache hit and failed lookups cost 0. [S13]
- Pages with no data: TikTok comments, Instagram comments and
  Twitter-style searches differ. Empty comment pages cost 0 on
  TikTok and Instagram; an empty profile-videos page costs 1; an
  empty X search page costs 1; a Pinterest user-pins empty page
  costs 1. [S3] Read the endpoint's own line before assuming.
- Errors are not charged on the endpoints that say so; the
  Instagram 200 placeholders for private, restricted or missing
  accounts do cost 1 credit. [S1]

## Through Firecrawl

- Firecrawl lists its ScrapeCreators capabilities at "2 Firecrawl
  credits when ScrapeCreators charges its 1 credit; a cache hit or an
  uncharged empty page costs nothing". [S14] Multiply the vendor
  figures by two for that route; a 10-credit call is 20.
- Firecrawl credit prices: Hobby USD 16 a month billed yearly for
  5,000 credits; Standard USD 83 for 100,000; Growth USD 333 for
  500,000; extra credits at USD 5 per 1,000 to 5,000 by plan. [S15]
  One ScrapeCreators credit through Firecrawl is two Firecrawl
  credits: USD 0.00166 on Standard (83 / 100,000 x 2) and USD 0.0064
  on Hobby (16 / 5,000 x 2), against USD 0.00188 direct on the
  smallest pack (arithmetic on the cited prices; extra-credit rates
  differ). Check the plan behind the client's Firecrawl key before
  quoting.
- Discovery of the catalogue is free; running a capability is billed
  at its listed price. [S15]

## Pricing a job before it runs

1. List the calls: endpoint, count, pages. One account read needs a
   profile call plus feed pages; a post read needs one post call.
2. Multiply by the credit cost per call, then by 2 on the Firecrawl
   route.
3. Subtract what `cache_max_age` is expected to answer free: take
   zero for a first read of a rare handle and up to 100 per cent for a
   repeat inside the window [judgment].
4. Add a margin of 20 per cent for retries and duplicates [judgment].
5. Compare with the budget a person set. Over it: stop and ask.

Worked example, fictional client Rimal Roastery: watch five rival
roasters on Instagram weekly, 3 feed pages each, plus the 20 newest
posts' post-detail: 5 profiles + 15 feed pages + 20 posts = 40
credits direct, 80 Firecrawl credits for the same work, plus 20 per cent = 96,
about USD 0.08 a week at the Standard rate above. The cheaper plan is to
skip post-detail, since the feed already carries likes, comments and
play counts (instagram.md).

## Budget rules

- No call without a ceiling in credits and in calls for the task.
- A first run on a new handle uses `cache_max_age=7d` or longer.
- A batch stops at the ceiling, reports what it finished, and does
  not start the next page.
- Spend is recorded per client, per task and per day, from the
  `credits_charged` values, not from the estimate.
