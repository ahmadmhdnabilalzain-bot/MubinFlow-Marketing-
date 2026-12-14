# D27 questions: higgsfield

### Q1
What does a `503` with `admission_control_unavailable` ask of you?

Expected answer: retry with backoff and the same idempotency key; it
is marked retryable.
File: `limits-and-queueing.md`

### Q2 (select)
Ten film variants due tomorrow: all at once or a pool, and webhook or
poll?

Expected answer: a pool sized to the account's concurrency so the
queue stays short; webhooks as the signal with slow polling as
back-stop.
File: `limits-and-queueing.md`

### Q3 (expert)
Two kinds of 429 body appear. How do you parse them?

Expected answer: the queue gives a coded `detail` object
(`account_queue_full`, `retry_after_seconds`); the Soul ID training
limit gives a plain `detail` string. Handle both.
File: `limits-and-queueing.md`

### Q4 (expert)
When is a new idempotency key right after a failure?

Expected answer: only when the job ended `failed` and the prompt
changed; after a 429, 503 or timeout reuse the same key.
File: `limits-and-queueing.md`
