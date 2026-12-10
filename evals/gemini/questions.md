# Questions

Factual questions an agent must answer from the pack.

### Q1
Which model string makes film, and what happened to gemini-omni-1.1-flash on 3
December 2026?

Expected answer: `gemini-omni-1.2-flash`. Since 3 December 2026 requests to
`gemini-omni-1.1-flash` route to 1.2 and are billed at 1.2 rates.
File: `platform-map.md`

### Q2
State Omni's duration range, default duration and aspect ratios.

Expected answer: 3 to 15 whole seconds, default 10 s; `16:9` (default) or
`9:16`. Over 15 s is INVALID_ARGUMENT.
File: `omni-generate.md`

### Q3
What are Omni's resolution options and which are upscaled?

Expected answer: 360p, 720p (default), 1080p and 4k; 1080p and 4k are upscaled.
File: `omni-generate.md`

### Q4
How much does a 15 s 720p Omni 1.2 film cost, and why?

Expected answer: About USD 1.04: 5,792 video tokens a second at USD 12 per
million, about USD 0.07 a second, plus small input and text token charges.
File: `prices-and-quotas.md`

### Q5
What does 4K cost a second and what is the senior rule on 1080p and 4K?

Expected answer: About USD 0.209 a second (17,376 tokens a second). They are
upscaled and cost 1.5 and 3 times 720p, so render 720p and upscale in the edit
unless a test shows the upscale is better.
File: `prices-and-quotas.md`

### Q6
What are Omni's rate limits at Tier 1?

Expected answer: 8 requests a minute and 40 a day; free tier not supported.
Daily quotas reset at midnight Pacific.
File: `prices-and-quotas.md`

### Q7
What spend limit applies at Tier 1 and what error does it give?

Expected answer: USD 10 per rolling 10 minutes; the API answers 429
RESOURCE_EXHAUSTED.
File: `prices-and-quotas.md`

### Q8
How do you get a single continuous shot from Omni?

Expected answer: Ask for it: 'in a single unbroken scene', 'single continuous
shot', 'no scene cuts'. The default is a montage with several shots.
File: `omni-prompting.md`

### Q9
How is a film edited across turns without re-uploading, and what must the
first call have set?

Expected answer: Send `previous_interaction_id` with the instruction; the
first call needs `store=true`, otherwise it cannot be edited.
File: `omni-edit-extend.md`

### Q10
What are the limits on extending a film?

Expected answer: 3 to 10 s per turn (10 default), up to 30 s total, only
appended to the end, using the last 10 s as context.
File: `omni-edit-extend.md`

### Q11
What can Omni not do with an uploaded film where someone speaks, and where is
editing uploads unavailable?

Expected answer: It cannot extend it with added dialogue (unless silent).
Editing or extending uploaded film is unavailable in the EEA, Switzerland and
the UK.
File: `omni-edit-extend.md`

### Q12
How many reference images and reference videos does Omni take?

Expected answer: Up to 6 reference images (3 per character for 2 characters).
Reference videos: 3 clips of up to 3 s for 3 to 10 s films, 1 clip for 11 to
15 s; only for new films; audio ignored.
File: `omni-generate.md`

### Q13
What limits first-and-last-frame film?

Expected answer: Duration 3 to 10 s; two frames with a duration over 10 s
returns INVALID_ARGUMENT.
File: `omni-generate.md`

### Q14
When must `delivery: uri` be used and what does it need?

Expected answer: For films over 4 MB (above 720p); it needs `store: true`;
poll the file until ACTIVE and download. GET on the interaction returns inline
base64.
File: `omni-generate.md`

### Q15
Which Omni request settings are not supported?

Expected answer: System instructions, temperature, top_p, stop sequences,
negative prompts, audio inputs, voice editing, YouTube sources, provisioned
throughput.
File: `omni-generate.md`

### Q16
What does Omni's page say about Arabic and other languages?

Expected answer: English is fully supported; other languages have not been
evaluated and results vary.
File: `arabic-and-gulf.md`

### Q17
What are the three Gemini 4 reading models and their prices per million tokens?

Expected answer: Carbon USD 4 in and 20 out; Neon 3 and 15; Hydrogen 1.50 and
7.50. Carbon and Neon have no free tier.
File: `platform-map.md`

### Q18
What happens to gemini-4-argon?

Expected answer: Deprecated; from 15 December 2026 requests route to Carbon at
Carbon rates.
File: `platform-map.md`

### Q19
How is a film sampled and tokenised in static mode?

Expected answer: 1 frame a second, audio at 1 kbps, a timestamp each second;
about 100 tokens a second at default resolution, about 300 at high.
File: `watch-and-hear.md`

### Q20
What fps range and clip settings can a static film part carry?

Expected answer: `processing` with `fps` in (0, 24], `start_offset` and
`end_offset` as second strings, `content_layers` of frames, audio, transcript.
File: `watch-and-hear.md`

### Q21
When is agentic video understanding right?

Expected answer: Long films (over 5 to 10 minutes) and targeted queries; up to
88 percent fewer tokens. Short films and broad questions should stay static.
File: `watch-and-hear.md`

### Q22
How do you make the viewer's answer follow a schema?

Expected answer: Use `response_format` with type text, mime_type
application/json and a schema; some constraints such as minLength are ignored,
minItems and maxItems are enforced.
File: `interactions-api.md`

### Q23
How long are interactions stored and how are they removed?

Expected answer: Paid tier 55 days (project can set 7, 14, 28), free tier 1
day; use the delete method or AI Studio logs; `store=false` stops storage.
File: `interactions-api.md`

### Q24
What are Files API storage limits?

Expected answer: Files kept 48 hours, 20 GB a project, 2 GB a file on the
Files page; you cannot download uploaded files but can download model-made
ones.
File: `files-api.md`

### Q25
Which errors must never be retried?

Expected answer: 400, 402 (prepay depleted) and 403. Retry 408, 429 and 5xx
with exponential backoff and jitter.
File: `errors-and-recovery.md`

### Q26
What does a 429 from quota_exceeded differ from rate_limit_exceeded?

Expected answer: quota_exceeded is the daily quota (resets at midnight
Pacific); rate_limit_exceeded is a per-minute or per-second limit.
File: `errors-and-recovery.md`

### Q27
How does Google treat paid and free content?

Expected answer: Paid: not used to improve products, logged briefly for abuse
detection. Free: used to improve products and human reviewers may read it.
File: `terms-and-rights.md`

### Q28
Who owns generated content under the terms?

Expected answer: Google does not claim ownership; it may generate the same or
similar content for others, so no exclusivity can be promised.
File: `terms-and-rights.md`

### Q29
What watermark do outputs carry?

Expected answer: SynthID, invisible, detectable programmatically, on every
Omni film and Nano Banana picture.
File: `terms-and-rights.md`

### Q30
What does Nano Banana 3 add and when was it released?

Expected answer: Native alpha, layer decomposition, segmentation, 8K,
upsampling, layered SVG, mask editing; released 8 December 2026.
File: `nano-banana.md`

### Q31
What does an image cost at 1K, 2K, 4K and 8K on Nano Banana 3?

Expected answer: USD 0.0336, 0.0504, 0.113 and 0.3402 (1,120; 1,680; 3,780;
11,340 tokens at USD 30 per million).
File: `nano-banana.md`

### Q32
What does `background: transparent` do with JPEG?

Expected answer: It forces a transparent PNG; JPEG returns 400
INVALID_ARGUMENT. Avoid 'white background' wording to prevent fringes.
File: `nano-banana.md`

### Q33
Which fields does the product's viewer not use that the platform documents?

Expected answer: response_format JSON schema, system_instruction, reported
usage, processing settings, thinking_level and max_output_tokens,
service_tier, retries.
File: `adapters-today.md`

### Q34
What can the product's film adapter not do yet?

Expected answer: Edit, extend, first-and-last-frame film, reference videos,
stored interaction retrieval, `task`, seed, ffprobe of the output.
File: `adapters-today.md`

### Q35
When does the viewer's price table go stale?

Expected answer: Read 2026-12-06 with a 30-day limit: it refuses to call after
5 January 2027.
File: `adapters-today.md`

### Q36
What can a 1 fps viewer not judge?

Expected answer: Frame rate, judder, strobing and flicker, loudness, flashing
safety: measure these with computed tools.
File: `watch-and-hear.md`

### Q37
What is the price of a Lyria 3.5 song and when does lyria-realtime-exp shut
down?

Expected answer: USD 0.08 a song; the realtime model shuts down 15 December
2026 with no rerouting.
File: `audio-models.md`


### Q38
What are Gemini 4 Hydrogen's default thinking level and the levels Carbon
supports?

Expected answer: Hydrogen and Neon default to `high` (low, medium, high,
xhigh). Carbon defaults to `medium` (low, medium, high). `minimal` is not
supported on Gemini 4.
File: `platform-map.md`

