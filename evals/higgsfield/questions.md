# Questions

Factual questions an agent must answer from the pack.

### Q1
What header carries credentials, and what is the form of the value?
Expected answer: `Authorization: Key <key id>:<secret>`. The legacy `hf-api-
key` and `hf-secret` headers still work; new work uses `Authorization`. Server
side only.
File: `api-lifecycle.md`

### Q2
List the request states and which are terminal.
Expected answer: queued, in_progress (non-terminal); completed, failed, nsfw,
canceled (terminal). Cancel works only while queued.
File: `api-lifecycle.md`

### Q3
What does a successful cancel return, and what if processing has started?
Expected answer: 202 Accepted with an empty body; a started request returns
400. A cancelled queued request is refunded.
File: `api-lifecycle.md`

### Q4
What is the recommended polling schedule?
Expected answer: Start at 2 s, grow gradually (about 1.5 times) to 10 s with
jitter, stop on a terminal state, set a per-model timeout. Retry 5xx and
network faults with backoff; stop on 401 and 404.
File: `api-lifecycle.md`

### Q5
A submit times out with no reply. What do you do?
Expected answer: Repeat the same endpoint and body with the same Idempotency-
Key; Higgsfield returns the original request_id without a second charge. Never
mint a new key on a 422 mismatch without finding out why.
File: `errors-and-recovery.md`

### Q6
What do 403, 423 and 429 mean and may they be retried?
Expected answer: 403 insufficient balance (retry after funds are added); 423
model temporarily blocked (later); 429 queue full or endpoint limit (wait
Retry-After, resubmit with the same key).
File: `errors-and-recovery.md`

### Q7
Are failed and nsfw requests charged?
Expected answer: No. Any reserved amount is refunded; a cancelled queued
request is refunded too.
File: `errors-and-recovery.md`

### Q8
What happens when concurrency is exceeded and when the queue is full?
Expected answer: Extra requests are accepted as queued and start when a
running one ends. When the queue (a multiple of concurrency, each batch output
counted) is full: 429 account_queue_full with Retry-After; nothing created or
charged.
File: `limits-and-queueing.md`

### Q9
What are the idempotency key rules?
Expected answer: 1 to 255 visible ASCII characters, UUID recommended; reuse
only with identical endpoint, body, webhook and Hf-Expires-After; array order
and nulls matter; a replay is a queued receipt, read status_url.
File: `limits-and-queueing.md`

### Q10
How long are outputs kept and how can you shorten it?
Expected answer: Seven days after the request finishes by default; account
retention 1 hour to 7 days; Hf-Expires-After from 3600 seconds up to account
retention (only shortens; out of range is 422); DELETE /requests/{id} removes
now.
File: `files-and-retention.md`

### Q11
What does a delete remove and keep?
Expected answer: Removes output files, stored inputs, prompt and parameters,
webhook URL and secret. Keeps request id, model, status, timestamps, cost and
billing records.
File: `files-and-retention.md`

### Q12
How do you upload a reference image?
Expected answer: POST /files/generate-upload-url with content_type; PUT the
bytes to upload_url with every upload_headers entry (no Higgsfield
credentials); use public_url in the model field. URL valid one hour.
File: `files-and-retention.md`

### Q13
Which upload content types are supported?
Expected answer: image/jpeg, image/jpg, image/png, image/webp, image/gif;
audio/wav, audio/x-wav; video/mp4. The type must match the one used to create
the URL.
File: `files-and-retention.md`

### Q14
How are webhooks configured and verified?
Expected answer: hf_webhook query parameter with an HTTPS URL; answer 2xx
within 10 s; verify Standard Webhooks signatures (webhook-id, webhook-
timestamp, webhook-signature) on the raw body with a 5-minute tolerance;
secret starts whsec_; rotate with a 24-hour overlap; dedupe by webhook-id.
File: `webhooks-and-sdk.md`

### Q15
What are the webhook retry rules?
Expected answer: 5xx and network failures retried up to two hours; 4xx is
permanent; duplicates possible; no deliveries after data is deleted, so keep
polling as fallback.
File: `webhooks-and-sdk.md`

### Q16
What is the Seedance 2.5 duration range and default, and its resolutions?
Expected answer: 4 to 30 integer seconds, default 5; 480p, 720p (default),
1080p; no 4K on the API.
File: `seedance-2-5.md`

### Q17
Which Seedance 2.5 fields exist beyond prompt, duration, resolution and ratio?
Expected answer: bitrate_mode (standard or high, default high), generate_audio
(default true), and output_format (mp4 or mov) on text-to-video; image_url and
end_image_url on image-to-video; image_urls, video_urls, audio_urls on
reference.
File: `seedance-2-5.md`

### Q18
What are the Seedance 2.5 reference limits?
Expected answer: 30 images, 10 videos, 10 audio files, at most 50 items; video
and audio each normalised to 30 s; on edit and extend the source counts in the
ten videos.
File: `seedance-2-5.md`

### Q19
Which Seedance 2.5 workflow takes no duration, and why?
Expected answer: video-edit: duration follows the processed source video (at
least 4 s); framing follows the source.
File: `seedance-2-5.md`

### Q20
Does Seedance 2.5 have a seed or negative prompt?
Expected answer: Neither field exists on the five pages; additionalProperties
is false so sending one is refused. Reruns differ.
File: `seedance-2-5.md`

### Q21
What does Seedance 2.0 offer that 2.5 does not?
Expected answer: A 4k tier (480p to 4k) on text-to-video; but only 4 to 15 s.
File: `seedance-2-0.md`

### Q22
What are Cinema Studio 4.0 limits?
Expected answer: 4 to 30 s, 480p or 720p only, ratios 16:9 to 21:9, 30 images,
10 videos, 10 audio; creative enums (genre, era, light, pacing, camera model,
lens, aperture, movement, palette); omit to let the director choose; 'auto'
not accepted.
File: `cinema-studio.md`

### Q23
What does Genjutsu motion transfer need and what are its limits?
Expected answer: video_url (4 to 30 s; longer is trimmed to 30 s) and 1 to 8
image_urls; prompt optional; resolution 480p, 720p, 1080p; use the higgsfield/
spelling.
File: `genjutsu.md`

### Q24
What are Soul V2's batch and seed rules?
Expected answer: batch_size is 1 or 4 only; seed 1 to 1,000,000 (omit, never
null); style_strength currently has no effect; with a character reference use
strength above 0.
File: `soul-models.md`

### Q25
How is a Soul ID trained?
Expected answer: POST /v1/custom-references with name, model_version (v1, v2,
cinema) and 1 to 100 image objects; poll GET /v1/custom-references/{id} for
not_ready, queued, in_progress, completed, failed; then pass
custom_reference_id.
File: `soul-models.md`

### Q26
What does Ads Studio take and return?
Expected answer: Brief prompt (up to 8000), niche, target_audience, language,
batch_size 1 to 8, aspect_ratio (14 values, no auto), up to 10 image_urls;
renders with GPT Image 2.5 Flare at 2k high; returns images with index and an
errors list.
File: `marketing-and-ads-studio.md`

### Q27
What are Ads Studio's price details?
Expected answer: About USD 0.084 an image as a budgeting illustration; token
prices (image output USD 30 per million); batch price is the sum of actual
image charges; reconciled on completion.
File: `marketing-and-ads-studio.md`

### Q28
When does Marketing Studio enhance_prompt work?
Expected answer: It needs a preset_id and 1 or 2 image URLs (product first,
optional person second); otherwise 422. References up to 16 when enhancement
is off.
File: `marketing-and-ads-studio.md`

### Q29
Who owns the outputs and may they be used commercially?
Expected answer: Higgsfield does not claim ownership and does not restrict
commercial use (Terms 4.4); no attribution required; outputs are not
exclusive; indemnity only on Enterprise.
File: `terms-and-ownership.md`

### Q30
May outputs be used to train another model?
Expected answer: No: sections 5.1(iii) and 5.2(iv) bar training, fine-tuning
or distilling any model on outputs, except models trained on the user's own
inputs or with written permission.
File: `terms-and-ownership.md`

### Q31
What does the training opt-out do?
Expected answer: A console setting 'Exclude data from training' per account or
organisation, off by default, excludes API inputs and outputs from training;
independent of retention. The help article says training occurs unless
Enterprise: tell the client both.
File: `terms-and-ownership.md`

### Q32
What must you not do with provenance marks?
Expected answer: Higgsfield may embed watermarks or C2PA-type signals and does
not warrant they persist; users agree not to remove, alter or obscure marks
the company applies. Keep the original file.
File: `terms-and-ownership.md`

### Q33
How does the connector's Seedance differ from the API's?
Expected answer: Connector seedance_2_5 has modes (t2v, omni_reference,
video_edit, video_extension), 4k, draft and draft_job_id, extension_mode,
default bitrate standard; the API pages list 480p to 1080p, default bitrate
high, no draft.
File: `mcp-and-console.md`

### Q34
Name five things the product's adapter does not support yet.
Expected answer: bitrate_mode and output_format; camera and style enums;
several images from one request (only the first is kept); edit, extend,
motion, swap and train kinds; reference video and audio; webhooks.
File: `adapter.md`

### Q35
What retention does the adapter set and why does it matter?
Expected answer: Hf-Expires-After 3600: files vanish an hour after finishing,
so the output must be downloaded at once.
File: `adapter.md`

### Q36
How are the two price systems related?
Expected answer: API bills a USD balance quoted by /estimate; apps and
connector bill credits (Plus USD 49 for 1,000; Ultra USD 129 for 3,000). They
do not reconcile: Seedance 2.5 720p is 35 credits per 5 s on plans; quote the
door you use.
File: `pricing-and-estimates.md`

### Q37
Which plans and concurrency does the pricing page list?
Expected answer: Free 0 credits, Plus USD 49 with 1,000, Ultra USD 129 with
3,000; video concurrency 1, 6, unlimited; image concurrency 1, 8, unlimited.
File: `pricing-and-estimates.md`

### Q38
How many video families and entries does the API list?
Expected answer: 22 families and 67 video entries; 14 picture families and 17
entries; 84 in all with Soul ID being a training workflow.
File: `catalogue-video.md`

### Q39
Why not ask a model for Arabic text or speech?
Expected answer: Letters garble and join wrongly; speech and dialect are
unreliable; the pages give no guarantee. Overlay Arabic with a real font and
use a verified voice.
File: `uae-use.md`

### Q40
A client wants before-and-after images for a clinic. What do you do?
Expected answer: Decline to generate treatment results: regulated, misleading;
escalate to the compliance route and the clinic's medical director.
File: `uae-use.md`

### Q41
What are the cheap tells of a generated film?
Expected answer: Label letters changing, wrong finger counts, object counts
that drift, face morphs on turns, over-smooth motion, jumps at segment joins,
generic audio beds.
File: `judging-output.md`
