# Credits and costs

Verified: 2026-12-14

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

## Pricing a job before it runs

1. List the calls: endpoint, count, pages. One account read needs a
   profile call plus feed pages; a post read needs one post call.
2. Multiply by the credit cost per call.
3. Subtract what `cache_max_age` is expected to answer free: take
   zero for a first read of a rare handle and up to 100 per cent for a
   repeat inside the window [judgment].
4. Add a margin of 20 per cent for retries and duplicates [judgment].
5. Compare with the order's budget. Over it: stop; more spend is the
   owner's decision (4gi).

Worked example, fictional client Rimal Roastery: watch five rival
roasters on Instagram weekly, 3 feed pages each, plus the 20 newest
posts' post-detail: 5 profiles + 15 feed pages + 20 posts = 40
credits, plus 20 per cent = 48, about USD 0.09 a week at the smallest
pack's rate. The cheaper plan is to skip post-detail, since the feed
already carries likes, comments and play counts (instagram.md).

## Keys, limits and storage (pages read 2026-12-14) [S14624]

- All keys of a team spend from one balance. A key's **credit limit**
  is a cap on that key, not a separate balance; a key handed to an
  agent or a new integration gets one. Changing the limit keeps the
  usage so far; "reset usage" restarts the count.
- Two different 402s: the key hit its limit
  (`error: api_key_credit_limit_exceeded`; raise the limit or reset
  usage) or the team is out of credits (an owner or admin buys more).
  Buying credits does not raise a key's limit. Neither is retried.
- `GET /v1/account/credit-balance` costs 0 credits and returns
  `creditCount`: read it before and after a batch and compare with
  the summed `credits_charged`.
- Revoking a key takes effect at once; the last key of a team cannot
  be revoked; create the new key and switch over first.
- Data storage (owner or admin, per team): "save request parameters"
  and "store full API responses" can each be turned off. Basic usage
  (path, status) is still logged; old data is not deleted; some error
  logs may still hold inputs. Turning off stored responses also stops
  new writes to the shared cache; you can still read an older cached
  copy with `cache_max_age`.
- Failed requests (4xx, 5xx) cost 0 credits, so a retry costs only if
  it succeeds.

## Choosing

- A key for the agency's own scheduled jobs: a limit set to the
  month's ceiling, so a loop cannot drain the team's balance.
- A key for any agent or tool that is not ours: the smallest limit
  that does the job, revoked after.
- Cache or fresh: cache (`cache_max_age` 7 days or more) for
  competitor profiles that change slowly; fresh only for a post being
  tracked this week.
- A job that would pass its ceiling: stop at the ceiling and report to the
  managing director; a top-up is the owner's decision (4gi).
- Machine payments (agents buying credits over 402): off. Only the
  owner buys credits.

## Budget rules

- No call without a ceiling in credits and in calls for the task.
- A first run on a new handle uses `cache_max_age=7d` or longer.
- A batch stops at the ceiling, reports what it finished, and does
  not start the next page.
- Spend is recorded per client, per task and per day, from the
  `credits_charged` values, not from the estimate.

## Traps

Re-read 2026-12-14 [S17451][S17450][S17455]:

- `cache_max_age` sets only how old a copy you accept; every value
  reads the same cached copy [S17451].
- Cache is rolling out endpoint by endpoint; an endpoint without it
  always bills a live read [S17451].
- Turning off "Store full API responses" stops new cache writes, so
  a later cache hit may not exist [S17450].
- Credits are one-time purchases that do not expire; prices can
  change at any time; refunds are at the vendor's discretion
  [S17455].
- A retry that returns an empty page can still be charged [S17452];
  see
  [errors and recovery](errors-and-recovery.md).
