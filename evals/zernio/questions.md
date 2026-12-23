# Questions

Factual and technical questions an agent must answer from the pack
`zernio`, as an interviewer would ask. Questions 25 to 36 are at
expert depth (LEDGER 4gs): no hands-on task is set.

### Q1
A client's Instagram caption is 2,400 characters. What happens and
what do you do?

Expected answer: the limit is 2,200, so it fails at publish; shorten
it. Only the first 125 characters show before "more".
File: `instagram-posting.md`

### Q2
What does `scheduledFor: "2027-01-04T19:30:00"` with no `timezone`
mean, and what is the UAE time of the post?

Expected answer: the default zone is UTC, so 19:30 UTC, which is
23:30 in the UAE. Send `timezone: "Asia/Dubai"` or an offset of +04:00.
File: `time-zones-gulf.md`

### Q3
Which five scope areas can a Connect link ask for, and which does the
content service ask for?

Expected answer: posting, analytics, comments, messaging, ads. The
content service asks for posting and read-only analytics; comments and
messaging belong to the ads management service (LEDGER 4uo).
File: `scopes-and-access.md`

### Q4
What is lost when a client connects a posting-only account?

Expected answer: analytics, the inbox and first comments (they need
the comments scope). Adding an area means connecting again.
File: `scopes-and-access.md`

### Q5
Name the two Instagram login methods and one thing only one of them
gives.

Expected answer: Instagram Login (default, no Page) and Facebook Login
(via a Page). Catalogue audio, the paid partnership label and ads
scopes need Facebook Login.
File: `connect-per-platform.md`

### Q6
How long does a handoff QR link work and how do you know it finished?

Expected answer: 30 minutes; poll the handoff status or wait for the
`account.connected` webhook.
File: `connect-flow.md`

### Q7
What does the client see on the consent screen, and whose name is it?

Expected answer: Zernio's app, which holds the platform approvals,
unless a posting connect passes your own OAuth app. The agency's brand
shows only on the welcome screen.
File: `connect-flow.md`

### Q8
How many accounts are free, and what does the third cost?

Expected answer: two accounts included; accounts 3 to 10 cost $6 a
month, 11 to 100 $3, 101 onward $1. A card is needed before the
third.
File: `pricing-and-cost.md`

### Q9
What does a Page, its Instagram account and a Meta ad account count
as?

Expected answer: three connected accounts.
File: `pricing-and-cost.md`

### Q10
What does the cost of a five-account client come to when the
workspace already has 5 accounts?

Expected answer: positions 6 to 10 at $6 is $30, AED 110 of cost; the price is
the owner's package price (AED 5,000 or 8,000 a month), so the cost is far
under half the smaller price (AED 2,500) and no flag is raised.
File: `pricing-and-cost.md`

### Q11
What is the TikTok daily cap on a Business-app account, and what
happens to a post past it?

Expected answer: 15 videos and 15 photo posts per rolling 24 hours,
counted apart; the post is held, not failed, and publishes when a slot
frees.
File: `tiktok-posting.md`

### Q12
Which two flags must every TikTok post carry?

Expected answer: `content_preview_confirmed: true` and
`express_consent_given: true` in `tiktokSettings`.
File: `tiktok-posting.md`

### Q13
What does a Threads post do with a 900-character shared caption?

Expected answer: fails with "Param text must be at most 500
characters long"; send a shorter `customContent`.
File: `other-platforms-posting.md`

### Q14
Why does LinkedIn refuse some reposted text?

Expected answer: it rejects duplicate content with `422`, even when
the earlier post is weeks old.
File: `other-platforms-posting.md`

### Q15
What are the three media calls and the upload address's lifetime?

Expected answer: presign, PUT to `uploadUrl`, then post with
`publicUrl`; `expiresIn` is 3,600 seconds; no Authorization header on
the PUT.
File: `media-and-uploads.md`

### Q16
What are the idempotency key's limits?

Expected answer: a UUID up to 255 characters; keys last 24 hours, are
scoped to the credential and path; a retry returns `200` with the
original post; the same key on another post returns `422`.
File: `errors-and-retries.md`

### Q17
Which statuses does a post move through, and which is a trap on
`publishNow`?

Expected answer: draft, scheduled, publishing, then published,
partial or failed. `publishNow` returns `207` when some targets fail,
which is a 2xx.
File: `posting-request.md`

### Q18
How do you read a webhook signature?

Expected answer: `X-Zernio-Signature` is the lowercase hex HMAC-SHA256
of the raw body with the endpoint secret; compare in constant time;
answer 2xx within 5 seconds and dedupe on the event id.
File: `webhooks.md`

### Q19
What is Zernio's hourly posting cap and what happens above it?

Expected answer: 25 posts an hour per account; extras are held and
posted automatically, not rejected.
File: `rate-limits-and-caps.md`

### Q20
Which platforms can Zernio unpublish from, and which not?

Expected answer: Threads, Facebook, X, LinkedIn, YouTube, Pinterest,
Reddit, Bluesky, Google Business and Telegram can; Instagram and
TikTok cannot (take down by hand).
File: `posting-request.md`

### Q21
How long does a Google Business post stay visible, and what follows?

Expected answer: about 7 days before Google archives it, so post at
least weekly; no video; one image.
File: `other-platforms-posting.md`

### Q22
What does `scopes=read` give and what refuses a write?

Expected answer: analytics, comments read and messaging read, never a
write; a write answers `403` `account_read_only` with
`details.requiredScope`.
File: `scopes-and-access.md`

### Q23
What does a Pinterest post need that no other platform does?

Expected answer: a `boardId` on every post, or it lands on whichever
board Pinterest returns first, and with no board it fails.
File: `other-platforms-posting.md`

### Q24
How fresh is analytics data and what is the exception?

Expected answer: synced about every 90 minutes and cached 60 minutes;
follower stats daily; YouTube daily views 2 to 3 days late.
File: `analytics.md`

### Q25
A post to five platforms shows `publishing` for a day. Why, and what
do you not do?

Expected answer: a TikTok entry stays `uploading` up to 48 hours and
holds the roll-up; the other entries report per target. Do not retry;
wait for `post.tiktok.url_resolved`.
File: `tiktok-posting.md`

### Q26
You retry a create with the same idempotency key but a changed media
address. What is returned and what do you do instead?

Expected answer: the original post, because the key matches alone and
a changed body does not matter; change the post with `PUT`.
File: `errors-and-retries.md`

### Q27
What are the three layers `POST /v1/posts` checks and in what order?

Expected answer: the same `Idempotency-Key` (original with `200`, or
`409 idempotency_conflict` while it runs); same `x-request-id` with
the same content fingerprint; same fingerprint alone (`409` with
`existingPostId`). Order: key, request id, fingerprint.
File: `errors-and-retries.md`

### Q28
Why can a queue and a per-entry time not give Instagram 19:30 and
TikTok 20:00 for one piece?

Expected answer: a queue slot is one time for every entry of a post;
use per-entry `scheduledFor` or two queues.
File: `scheduling-and-queues.md`

### Q29
A Business-app TikTok account is asked for a "friends only" video.
What is the answer?

Expected answer: rejected; a Business-app account publishes video
public only; the route to a non-public video is a Creator Inbox
draft.
File: `tiktok-posting.md`

### Q30
What do `errorCategory` values `auth_expired`, `user_content` and
`platform_rate_limit` mean for your next action?

Expected answer: reconnect; fix the content then retry; wait and
retry later (Zernio already retried a few minutes). Facebook code 368
subcode 1390008 is not retried; wait hours.
File: `errors-and-retries.md`

### Q31
When does an account become `restricted` and what then?

Expected answer: after three identical account-level failures in a
row, `account.restricted` fires once; publish-now and past times are
refused with 422 `account_restricted`, scheduled posts are accepted,
and one publish-now is let through 24 hours after the last failure.
File: `errors-and-retries.md`

### Q32
How many webhook attempts and when is an endpoint disabled?

Expected answer: up to 7 attempts, then the dead-letter queue; an
endpoint is disabled after 3 days with no success and 20 consecutive
terminal failures, never for zero-content-retention teams, whose lost
events are not redelivered.
File: `webhooks.md`

### Q33
The Zernio request budget for 2 and for 300 accounts?

Expected answer: 60 per minute up to 2 accounts and 600 per minute
from 3 to 1,000; analytics use a 10-second window of a sixth of it,
at least 60; one counter for every key and for v1 and v2.
File: `rate-limits-and-caps.md`

### Q34
Where does a Meta ad account's connect differ from a posting connect?

Expected answer: ads connects always run on Zernio's app, and a Meta
Ads connection is a separate `metaads` account that does not serve
organic posting or Page Insights; it bills as an account.
File: `scopes-and-access.md`

### Q35
Why must a Reel cover be set at creation, and what else cannot be
added later?

Expected answer: Meta only allows `comment_enabled` to be updated on
published media, so the cover cannot change; the AI label cannot be
added later either.
File: `instagram-posting.md`

### Q36
Name three things the route cannot do that a person with the
platform's app can.

Expected answer: any three of: Instagram Story link stickers and
captions; edit a published Instagram, TikTok or Threads post; a
non-public TikTok video through a Business-app account; LinkedIn
direct messages; Google Business video.
File: `limits-against-native.md`
