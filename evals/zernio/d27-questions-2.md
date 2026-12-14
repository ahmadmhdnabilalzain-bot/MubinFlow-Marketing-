# D27 questions: zernio, part 2

Files deepened on 2026-12-14. Q5 to Q9 are expert; (select) marks
selection questions.

### Q1
How many analytics queries can one user have running at once, and what
does the 429 look like?

Expected answer: 50, across keys and dashboard sessions; the answer is
429 with `Retry-After: 2` and `details.scope:
concurrent_analytics_queries`.
File: `analytics.md`

### Q2 (select)
Thirty clients' monthly reports: one loop with 30 parallel reads, or
what?

Expected answer: a loop with limited concurrency, one client after
another, using the daily `delta` cursor; parallel live account routes
hit the per-account hourly cap of 120 and the workspace window.
File: `analytics.md`

### Q3
Why is a number read 60 minutes after posting suspect?

Expected answer: Zernio syncs about every 90 minutes and caches post
analytics for 60 minutes; reach is read 48 hours after the last post.
File: `analytics.md`

### Q4 (select)
A client wants an Instagram Story with a link sticker and music. Route?

Expected answer: not through Zernio: the Graph API gives no link
sticker and the page offers none of music, polls or countdown; the
client adds it in the app by hand.
File: `limits-against-native.md`

### Q5 (expert)
You must stop all of a client's scheduled posts tonight. What do you
do and what do you check first?

Expected answer: list scheduled posts and move them to draft with
`PUT` and `isDraft: true` (the lifecycle page says `isDraft` wins over
`scheduledFor`, but shows no example, so test on one post first);
confirm by listing; delete removes the record with no webhook.
File: `scheduling-and-queues.md`

### Q6 (expert)
After unpublishing every copy, what status is the post and what can be
done with it?

Expected answer: `cancelled`; it is editable and reschedulable like a
draft.
File: `scheduling-and-queues.md`

### Q7 (expert)
Which limits apply to a comments read and reply, and where is the
Reddit one?

Expected answer: no comment-only limit; they draw on the workspace
request budget. Reddit allows 1,000 requests per 10 minutes per
connected user, shared by every operation on that account.
File: `rate-limits-and-caps.md`

### Q8 (expert)
A held post at the hourly cap: do you recreate it?

Expected answer: no; it posts when a slot frees; recreating makes a
duplicate. Log it as late.
File: `rate-limits-and-caps.md`

### Q9 (expert)
Café client says yes to replies about hours only. What changes in
access, and what stays off?

Expected answer: reconnect Instagram with posting and comments; the
consent screen reads wider because Meta cannot split read from write;
private reply, hide and delete stay off; complaints go to the owner.
File: `examples-cafe-clinic.md`

### Q10 (select)
Queue or explicit times for a dated Ramadan offer?

Expected answer: explicit `scheduledFor` in `Asia/Dubai`; a queue's
weekday slots do not know the fasting day, and a dated claim must not
repeat.
File: `playbook-schedule-a-month.md`
