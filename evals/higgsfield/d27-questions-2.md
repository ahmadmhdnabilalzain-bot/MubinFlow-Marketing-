# D27 questions: higgsfield, part 2

Files deepened on 2026-12-14. Q5 to Q10 are expert; (select) marks
selection questions.

### Q1
What is the reference-token form in a Cinema Studio prompt?

Expected answer: one-based, three brackets each side: `<<<image_1>>>`,
`<<<video_1>>>`, `<<<audio_1>>>`, each pointing at an attached item of
the same type.
File: `cinema-studio.md`

### Q2 (select)
Genjutsu or an image-to-video model for a gesture on a mascot?

Expected answer: Genjutsu motion transfer, 1 to 8 subject pictures;
new motion from a still is an image-to-video model; Genjutsu makes no
speech.
File: `genjutsu.md`

### Q3
Pixel floor for the object-swap source?

Expected answer: at least 409,600 pixels a frame; 480x854 passes,
360x640 does not.
File: `genjutsu.md`

### Q4 (select)
Webhook endpoint on a private staging address: accepted?

Expected answer: no; the URL must be HTTPS, resolve only to public IP
addresses and carry no credentials; rejected at submit.
File: `webhooks-and-sdk.md`

### Q5 (expert)
A retried submit gets 422 with the same key. Likely cause?

Expected answer: `Hf-Expires-After` (part of the idempotency
fingerprint) or the body differs from the first call.
File: `files-and-retention.md`

### Q6 (expert)
Two second-level 429 shapes: how do they differ?

Expected answer: the queue 429 has a coded `detail` object
(`account_queue_full`, `retry_after_seconds`); the Soul ID training
limit has a plain `detail` string.
File: `limits-and-queueing.md`

### Q7 (expert)
Does the planner send `hf_webhook`?

Expected answer: no; it polls. The receiver code exists and makes the
callback the fast path with polling as the fallback.
File: `adapter.md`

### Q8 (expert)
Two `failed` results on the same body. Next step?

Expected answer: do not try a third time unchanged; shorten the
prompt, lower the tier or drop a reference; a new key only for a
changed body.
File: `errors-and-recovery.md`

### Q9 (expert)
What does a Genjutsu restyle bill, and on what basis?

Expected answer: per source second rounded up after trimming to 30 s,
about USD 0.318 at 480p, 0.681 at 720p, 1.632 at 1080p; trim the
source to the beat.
File: `genjutsu.md`

### Q10 (select)
API quote or credit plan for a repeated client monthly film?

Expected answer: API (dollars, quoted); the two systems do not
reconcile; plan prices are the agency's cost, not the client's price.
File: `pricing-and-estimates.md`
