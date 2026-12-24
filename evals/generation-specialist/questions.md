# Questions: generation-specialist

Factual questions an agent must answer from the pack. The expected answer and
the file that holds it follow each question.

### Q6
In image to video, is the prompt required, and what sets the framing?

Expected answer: The prompt is optional; the framing follows the start image;
write a short one anyway [S11].
File: `film-from-a-still.md`

### Q9
What does the risk screen score, and what does a score of 3 or more require?

Expected answer: Points for fine hands, a readable face, more than three
people, fast action, words, exact counts, real landmarks or exact shapes, long
takes and exact brand colours; 3 or more means change the shot, never retry
with wording.
File: `design-a-shot.md`

### Q10
How many accept rows does an asset need, and what must each be?

Expected answer: At least three; each passes or fails by looking or listening,
names its evidence and could fail.
File: `accept-rows.md`

### Q11
What does `attempts` allow, and is there a third?

Expected answer: 1 or 2; no third attempt exists: the host refuses it
and no person decides it.
File: `write-the-generation-plan.md`

### Q12
What does the interface return when the queue is full, and what do you do?

Expected answer: 429 account_queue_full with Retry-After; nothing is created
or charged; wait and resubmit with the same idempotency key [S17][S16].
File: `queues-and-limits.md`

### Q14
Are failed and nsfw requests charged, and may you reword to pass moderation?

Expected answer: Neither is charged [S16]; do not reword, split or switch
model to evade a moderation refusal.
File: `queues-and-limits.md`

### Q15
What route does an Arabic spoken line take?

Expected answer: Route A: a voice asset made first and accepted by transcript,
then a front-facing still, a silent clip from it, and the voice laid in the
edit with the mouth out of frame or closed on the cut; no lip-sync tool
moves a mouth on a finished clip. The maker's guide shows no Arabic
dialogue examples [S7].
File: `speech-to-camera.md`

### Q16
Order the ways to put a real product in a generated shot.

Expected answer: Plate and composite first; image to video from the client's
photograph; reference generation with several views; never from words.
File: `composite-or-generate.md`

### Q17
What is the first-attempt target and the alarm line?

Expected answer: About nine in ten; alarm below 80 per cent over a month with
at least 20 assets per kind.
File: `audit-first-attempt.md`

### Q18
What do Google's models add to every output?

Expected answer: C2PA Content Credentials and a SynthID watermark; never strip
them [S3].
File: `model-families.md`

### Q22
What is the `estimate` of an asset?

Expected answer: The worst case of the asset: the host's estimate for one
attempt times its attempts, with the date of the estimate.
File: `settings-and-cost.md`

### Q23
Which scenes does the pack avoid in Ramadan?

Expected answer: Eating or drinking in public daytime scenes; show iftar after
sunset with the family.
File: `emirates-dress-settings.md`

### Q26
A maker's release note says a model renders Arabic text natively. May the plan
ask that model for the brand's Arabic wordmark? What earns any permission?

Expected answer: No. The wordmark, prices, claims, legal and religious lines
and names stay with the renderer whatever the claim. The Arabic text test (12
items in four length classes, five samples each, read letter by letter by the
Arabic editor) can open only incidental Arabic of a passed class, for the
tested model, version, size, tier and ratio.
File: `arabic-text-model-test.md`

### Q27
What is the pass line of the Arabic text test, and which two items close a
model to Arabic text whatever the maker says?

Expected answer: An item passes at five of five samples; a class passes when
every item passes; four of five with no reversed or invented sample is
draft-only. A model that fails class W, the lam-alef item (T6) or the heavy
dot item (T2) is closed [judgment].
File: `arabic-text-model-test.md`

### Q28
Name the six checks made on each sample in the Arabic text test.

Expected answer: Letters, joining, dots and marks, direction, surroundings
(no ghost glyphs or invented words), and edges (clipping). All six must hold.
File: `arabic-text-model-test.md`

