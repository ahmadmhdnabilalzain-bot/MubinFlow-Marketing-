# Questions: generation-specialist

Factual questions an agent must answer from the pack. The expected answer and
the file that holds it follow each question.

### Q1
What duration range and default does Seedance 2.5 take, and which resolutions
do the API pages list?

Expected answer: 4 to 30 seconds, default 5; 480p, 720p (default) and 1080p on
the API pages; 4K was added in the app on 2026-11-11 [S10][S24].
File: `model-families.md`

### Q2
How many references can one Seedance 2.5 generation take?

Expected answer: Up to 30 images, 10 videos and 10 audio files, at most 50
items in all; the stable range is 1 to 8 subjects in images [S12][S7].
File: `reference-roles.md`

### Q3
What are the two variants of GPT Image 2.6 and when does each lead?

Expected answer: Flare is the smaller, faster one for everyday work, drafts
and series; Sunburst is the base model for detail and precise edits, slower
[S1][S24].
File: `model-families.md`

### Q4
How many references does Nano Banana 2.1 hold, what are its resolutions,
and which job is it for on Higgsfield?

Expected answer: Up to 14 images, with up to 4 characters and 10 objects held;
1K default, 2K and 4K [S5][S24]. On Higgsfield only a new cartoon or
illustrated character, not photos or product shots [S42].
File: `model-families.md`

### Q5
Which field do you set when a music bed and a voice will be laid over a
Seedance film, and what do you not write in the prompt?

Expected answer: Set generate_audio to false; do not write 'no sound' in the
prompt [S23].
File: `film-prompt-anatomy.md`

### Q6
In image to video, is the prompt required, and what sets the framing?

Expected answer: The prompt is optional; the framing follows the start image;
write a short one anyway [S11].
File: `film-from-a-still.md`

### Q7
What must be true of a first and a last frame given to Seedance?

Expected answer: They share one aspect ratio, or the last frame stretches;
each anchor is described separately [S7].
File: `film-prompt-anatomy.md`

### Q8
What does Seedance 2.5 Draft Mode do?

Expected answer: A 480p draft first, then a render of the chosen one at 1080p
(or 4K), keeping prompt, references, seed, ratio and duration; a draft costs
fewer credits and counts as an attempt [S24].
File: `settings-and-cost.md`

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
What does `attempts` allow, and who decides a third?

Expected answer: 1 or 2; a third attempt is the operator's decision and the
host refuses it.
File: `write-the-generation-plan.md`

### Q12
What does the interface return when the queue is full, and what do you do?

Expected answer: 429 account_queue_full with Retry-After; nothing is created
or charged; wait and resubmit with the same idempotency key [S17][S16].
File: `queues-and-limits.md`

### Q13
How long does Higgsfield keep finished request files?

Expected answer: Seven days after the request finishes, then deleted; download
accepted outputs before [S19].
File: `queues-and-limits.md`

### Q14
Are failed and nsfw requests charged, and may you reword to pass moderation?

Expected answer: Neither is charged [S16]; do not reword, split or switch
model to evade a moderation refusal.
File: `queues-and-limits.md`

### Q15
What route does an Arabic spoken line take?

Expected answer: Route A: a voice asset made first and accepted by transcript,
then a front-facing still, a silent clip from it, and Lipsync Studio on the
clip and the voice (duration-mismatch mode cut-off or silence) [S23]; the
maker's guide shows no Arabic dialogue examples [S7].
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

### Q19
What are GPT Image 2.6's custom size rules?

Expected answer: Both edges multiples of 16 and an aspect ratio from 1:3 to
3:1 [S1].
File: `model-families.md`

### Q20
Does Higgsfield expose a seed, and how is identity kept?

Expected answer: Not on most models; identity is held by references and anchor
assets, so reuse an asset instead of a number [S23].
File: `model-families.md`

### Q21
Does Seedance 2.5 video edit take a duration?

Expected answer: No; the output keeps the source's framing and length within
about 0.3 seconds [S13][S7].
File: `film-prompt-anatomy.md`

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

### Q24
Which Seedance 2.5 modes have an `aspect_ratio` field?

Expected answer: Text to video and reference to video (default 16:9). Image
to video, video edit and video extend take the ratio of their image or source
video and cannot set it [S10][S11][S12][S13][S7].
File: `settings-and-cost.md`

### Q25
Which model does Higgsfield route a new invented person to, and a recurring
one?

Expected answer: Soul 2.0 for a new person; a Soul ID into Soul 2.0 for a
recurring one; it warns against making a person from scratch on the Nano
Banana line [S23].
File: `choose-the-model.md`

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

### Q29
What did the Higgsfield pages say about Arabic text in models when read on
2026-12-10?

Expected answer: Kling Image 4.0 claims text in 7 languages without naming
them; the routing page sends exact text to GPT Image and says to verify it at
full zoom, and says no text on the image for Soul; the earlier Seedream 5.0
Pro Arabic claim was no longer on the changelog [S23][S24][unverified].
Re-read on 2026-12-10, the OpenAI guide and Google's Nano Banana 3 pages
named no Arabic claim [S1][S28][S29].
File: `arabic-text-model-test.md`
