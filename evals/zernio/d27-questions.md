# D27 questions: zernio

Technical questions from the files deepened on 2026-12-14. Q8 to Q14
are expert depth; selection questions are marked (select).

### Q1
A client on the content service asks for comment replies. Which scope
stays off the Connect link, and what stays possible?

Expected answer: `comments`. Replies belong to the ads management service
(LEDGER 4uo); the content account posts, the comments routes and a first
comment do not work.
File: `comments-api.md`

### Q2
After a `POST /v1/inbox/comments/{postId}` times out, what do you do
before retrying?

Expected answer: list the post's comments (an empty list proves
nothing), then retry with the same `Idempotency-Key`. Keys last 24
hours, scoped to credential and exact path.
File: `comments-api.md`

### Q3
A page of comments looks 8 minutes stale. Is it a fault?

Expected answer: no; the lists are cached and can lag up to 10
minutes. The agency's own reply or delete refreshes that post.
File: `comments-api.md`

### Q4 (select)
A client wants replies to price questions on Instagram. Which route:
public reply, private reply, or neither, and why?

Expected answer: neither settles it in the agency's own words: reply
only from details the client confirmed, pointing to their WhatsApp or
booking link. Private reply is a DM, breaks the "never answer
messages" rule, allows one per comment inside 7 days and counts as an
outbound message.
File: `comments-api.md`

### Q5 (select)
Spam under a Facebook post and a YouTube video. Which action on each?

Expected answer: Facebook: hide (reversible; author still sees it).
YouTube has no hide: use moderation (approve, reject, hold) or
delete.
File: `comments-api.md`

### Q6
Which platforms deliver `comment.received` in real time?

Expected answer: Instagram, Facebook, Threads and TikTok (Business
app). YouTube, LinkedIn, Bluesky and Reddit are polled; X does not
fire it.
File: `comments-api.md`

### Q7
What does an absent `instagramProfile` on a comment event mean?

Expected answer: unknown, never "not a follower": Meta reveals the
follow relationship only for people who have messaged the account.
File: `comments-api.md`

### Q8 (expert)
Your product answers every `comment.received` and begins replying to
itself. Cause and fix?

Expected answer: Meta re-delivers the account's own replies as
comments events. Skip events where `author.isOwnAccount` is true, and
dedupe on the event `id`.
File: `comments-api.md`

### Q9 (expert)
A private reply returns 502 with `privateReplyOutcome: "unknown"`.
Retry?

Expected answer: not blind; Meta may have delivered it. Check the
conversation first. A 400 with `privateReplyConsumed: true` is final:
do not retry. A 429 with `not_sent` may be retried later.
File: `comments-api.md`

### Q10 (expert)
A webhook endpoint answers 429 with `Retry-After: 120`. What happens
to deliveries, including to other endpoints on the same URL?

Expected answer: the first retry waits at least that long (no wait
over 15 minutes, up to 10% jitter), and all deliveries to that exact
URL pause for the `Retry-After` time (15 s default, 15 min cap).
File: `webhooks.md`

### Q11 (expert)
How do you route an event to a client without a lookup, and which
event families carry no profile?

Expected answer: set the client id as the profile's `externalId`; the
event lists `profiles[].externalId`. `verification.*`, `balance.*`,
`api.changelog.published` and `webhook.test` carry none.
File: `webhooks.md`

### Q12 (expert)
`scheduledFor: "2027-01-04T19:30:00"`, `timezone: "Asia/Dubay"`.
What comes back?

Expected answer: 400 `Invalid timezone provided`; the check runs
only when `scheduledFor` is set. On queue slots it is
`invalid_field_value` with `param: timezone`.
File: `time-zones-gulf.md`

### Q13 (expert)
A grid row carries last month's date. What happens?

Expected answer: a past time is not queued; it publishes in the same
request. The checker must flag rows earlier than the run time.
File: `time-zones-gulf.md`

### Q14 (select)
Webhook or poll for post outcomes, and when is polling right?

Expected answer: webhook (`post.platform.*`) plus a daily
reconciliation; poll only where a platform is polled upstream, at
5 minutes at most. Seven attempts over about 51 hours then dead
letter; zero content retention cannot redeliver.
File: `webhooks.md`
