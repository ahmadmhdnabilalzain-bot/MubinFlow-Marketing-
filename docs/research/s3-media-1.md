# Stage 3 scout, media (part 1): ElevenLabs

Since ruled: the video, image and dubbing models listed here are not
used (films: Muse Video 2 or Happy Wan; pictures: three models via fal).
No Eleven Music in client pieces until the agency-use plan is in place.

Prefix D: = https://elevenlabs.io/docs/
Prefix AR: = https://elevenlabs.io/docs/api-reference/
Prefix OV: = https://elevenlabs.io/docs/overview/
All pages read 2026-12-06. Numbering follows the brief (1 to 6).

## 1. What the interface produces

Speech from text (verified, OV:models.md):
- Models: Eleven v4 (90+ languages, 100,000 characters per request),
  v4 Turbo, v3 (70+, 5,000), v3 Conversational, Multilingual v2 (29
  languages, 10,000), Flash v2.5 (32 languages, 40,000).
- Arabic: v4 and v3 list Arabic (`ar`). Multilingual v2 lists
  "Arabic (Saudi Arabia, UAE)". Flash v2.5 is "all languages from v2
  plus Hungarian, Norwegian, Vietnamese", so it carries the same two
  Arabic variants. Models page, sections Eleven v4, Multilingual v2.
- Gulf, Levantine or Maghrebi dialect selection by tag for speech:
  not found: models and text-to-speech pages searched for dialect
  names (egypt, gulf, levant, moroccan, khaliji); only the variants
  above appear.
- Limits by model: OV:models.md section "Character limits" (v4 about
  100 minutes, v3 about 5, Flash v2.5 about 40, Multilingual v2 about
  10 minutes of audio).
- Streaming: chunked transfer (AR:streaming.md).
- Multi-speaker dialogue endpoint "Text to Dialogue" exists (index:
  https://elevenlabs.io/docs/llms.txt).

Voice cloning (verified, index and AR:voices/llms.txt): endpoint
"Create IVC voice" (instant voice clone) exists. Professional
(trained) cloning: not found: AR:voices/llms.txt read only for IVC
entries; the professional clone endpoints were not opened.
Consent rules: see section 4.

Sound effects (verified, OV:capabilities/sound-effects.md): from a
text prompt; duration 0.1 to 30 seconds; "40 credits per second when
duration is specified"; seamless looping option; output MP3 44.1 kHz or
WAV 48 kHz (pricing page, https://elevenlabs.io/pricing/api).

Music (verified, OV:capabilities/music.md and AR:music/compose.md):
- Models Eleven Music v2.5 and v2 (OV:models.md). Prompt or
  composition plan; instrumental flag; audio reference and inpainting;
  video-to-music, stem separation, finetune endpoints
  (AR:music/llms.txt).
- Length: API field `music_length_ms` accepts 3,000 to 600,000 ms;
  the capability page and pricing page say 5 minutes maximum. See
  "Contradictions".
- Output 44.1 kHz, 128 to 192 kbps (pricing page).
- Option `sign_with_c2pa` signs MP3 output (AR:music/compose.md).

Speech to text with timings (verified, OV:capabilities/speech-to-text.md
and AR:speech-to-text/convert.md):
- Scribe v3: 90+ languages including Arabic (`ara`), word-level
  timestamps, character-level option (`timestamps_granularity`),
  diarisation up to 32 speakers, keyterm prompting up to 1,000 terms,
  secondary languages for mixed-language audio.
- Input file under 5.0 GB; minimum 100 ms. Realtime: Scribe v3 Live.
- Arabic dialect tags for speech to text: not found: language list on
  the speech-to-text page shows base codes only.

Dubbing (verified, OV:capabilities/dubbing.md, AR:dubbing/create.md):
- v1 supports the Eleven v3 language set; "region-qualified dialect
  tags are not supported". v2 lists 90+ languages; Arabic row shows
  one dialect, `ar-EG`.
- Input: file or `source_url`; `num_speakers` (0 = detect);
  `watermark`, `start_time`, `end_time`, `highest_resolution`,
  `drop_background_audio`. Formats MP3, MP4, WAV, MOV (pricing page).

Generated images, generated video, lip-sync (verified): the
ElevenCreative "Flows" API has `POST /v1/flows/video`, `/v1/flows/image`
and a speech flow (https://elevenlabs.io/docs/api-reference/flows/llms.txt).
- Video request, model `bytedance-seedance-v2` (and `-fast`, `-mini`):
  `duration_secs` default 5, `resolution` 480p to 4k (fast: 480p and
  720p), `aspect_ratio` auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16, and up
  to 3 reference `audios`, "for lipsync" (page: AR:flows/video/create.md).
- Image-and-video guide names Google Veo 3.1, Kling 2.5 and Flux 1
  Kontext Pro as selectable models in the app, with Upscale and
  LipSync tools, and says some models are restricted in the United
  States (D:eleven-creative/playground/image-video.md).
- Maximum duration per model, other models' limits and the image
  endpoint's size limits: not found: only the first lines of the video
  and image pages were read.
- Talking avatar as a named endpoint: not found: flows index lists
  video, image, speech and templates only.

## 2. How a job runs

- Speech and sound effects: one synchronous request returns audio;
  streaming variants exist (verified, AR:streaming.md).
- Speech to text: synchronous by default; `webhook=true` returns early
  and delivers the result to configured webhooks, with `webhook_id`
  and `webhook_metadata` (verified, AR:speech-to-text/convert.md).
- Dubbing: create returns a `dubbing_id` and `expected_duration_sec`
  (verified, AR:dubbing/create.md). The status and download calls were
  not opened: not found: AR:dubbing/llms.txt lists them, pages unread.
- Flows (image and video): create, get and list endpoints, which
  implies submit-then-fetch (verified, AR:flows/llms.txt).
- Result retention: not found: history endpoints exist
  (AR:history/llms.txt) but no retention period was read. The
  concurrency doc page returned 403; the table is from OV:models.md.
- Concurrency by plan (verified, OV:models.md section "Concurrency and
  priority"). Columns: Multilingual v2 / Flash / speech to text /
  realtime STT / music / sound effects:
  - Free 2 / 4 / 8 / 6 / 0 / 4
  - Starter 3 / 6 / 12 / 9 / 2 / 4
  - Creator 5 / 10 / 20 / 15 / 2 / 6
  - Pro 10 / 20 / 40 / 30 / 2 / 6
  - Scale and Business 15 / 30 / 60 / 45 / 5 / 8
  - Enterprise: "elevated" (music "highest").
  Beyond the limit requests queue at lower priority. Response headers
  `current-concurrent-requests` and `maximum-concurrent-requests`
  report it. Requests-per-minute limits: not found.

## 3. Cost

Unit and public prices, pay-as-you-go list (verified,
https://elevenlabs.io/pricing/api, excluding taxes):
- Speech: v4 $0.08 per 1,000 characters; v4 Turbo $0.04; v3 $0.08;
  v3 Conversational $0.04; Multilingual v2 $0.08; Flash/Turbo $0.04.
- Speech to text: Scribe v3 $0.20 per hour; keyterm prompting $0.050
  per hour; transcript editing $0.066 per hour; Scribe v3 Live $0.22.
- Music $0.15 per minute. Sound effects $0.12 per minute. Voice
  isolator and voice changer $0.12 per minute.
- Dubbing v1 $0.33 per minute; dubbing v2 $2.20 per minute.
- Plans: Starter $6, Creator $22, Pro $99, Scale $299, Business $990
  per month. The per-unit price shown is the same on every plan; the
  included allowance rises (v4: 10,000 characters on Free, 75,000
  Starter, 275,000 Creator, 1,238,000 Pro, 3,738,000 Scale, 12,375,000
  Business).
- Price of image and video generation per job: not found: pricing page
  text has no image or video row.

How a program learns what a job cost:
- Speech: response header `character-cost`, plus `request-id` and
  `x-trace-id` (verified, AR:introduction.md, "Tracking generation
  costs", Python and JavaScript samples).
- Other products: no cost header seen. Workspace usage endpoint
  `POST /v1/workspace/analytics/query/usage-by-product-over-time`
  returns columns with units `credits`, `usd`, `eur`, `gbp` and more,
  grouped by product type, model, voice, user and other columns
  (verified, AR:analytics/workspace/usage.md). Per-request cost
  field for speech to text, music, dubbing: not found: those
  convert pages were searched for "cost"; none seen.
- A failed job charged or not: not found: no page read states it.

## 4. Terms

Pages: https://elevenlabs.io/terms-of-use (last updated 09 October
2026) and https://elevenlabs.io/use-policy (same date). Verified.
- Commercial use: "Free User" may use only for non-commercial
  purposes; a paid plan may use for commercial purposes (terms 3(c)).
  Music is "cleared for nearly all commercial uses ... advertisements"
  (OV:capabilities/music.md); the pricing page says "Commercial use
  licensing on Starter+ plans" for music.
- Use for the account holder's paying customers: the terms permit
  commercial use by a Paid User; a separate "OEM Terms" covers
  "bundling, making available and sublicensing" (terms, supplemental
  list). OEM terms text: not found: https://elevenlabs.io/terms-of-use/oem
  returned 404.
- Cloning and likeness: the use policy bars "cloning, synthesizing, or
  impersonating the voice, identity, or likeness of any living
  individual without their explicit and informed consent or other valid
  authorization"; no voice recordings of anyone under 18; no likeness
  of a specific real minor. A User Voice Model may be made from "your
  voice or a voice you are authorized to share" (terms section 4(b)).
- Refused or prohibited: child exploitation; spam and unlawful
  automated calling; deceptive advertising and false endorsement;
  election interference; political campaigning without written
  consent; explicit sexual content; government-entity use needs
  written approval (use policy sections 1 to 6).
- Data: customer content licensed to ElevenLabs to provide and improve
  services including a voice's "persona"; opt-out of training in
  account "Data use" menu; no standalone commercialisation of a voice
  without permission (terms 4(d), 4(i)). Retention periods: not found:
  privacy policy (625 lines) not searched beyond the terms page.
- Resale of the interface itself as a product: not found beyond the
  OEM mention above.

## 5. Keys

Verified, OV:administration/workspaces/api-keys.md.
- User keys and service-account keys. Restrictions: endpoint scope,
  credit quota, IP allowlist (1 to 100 entries per key).
- Expiry 15 minutes to 30 days on user keys only; service keys do not
  expire. Rotation: create new, switch, delete old; service-account
  keys can be created and deleted by API.
- Leaked keys on public GitHub are disabled automatically.
- Sub-keys per customer: service accounts are separate identities
  with their own keys; workspaces and groups exist
  (https://elevenlabs.io/docs/api-reference/llms.txt). A per-customer
  usage tag field: not found: usage `group_by` lists product type,
  model, voice, user, resource and similar, not a free tag.

## 6. Availability in the UAE

Not found: terms, use policy and data-residency pages searched for
"United Arab Emirates", UAE, Dubai and supported countries; no hit.
Data residency (Enterprise) offers EU, US, India, Singapore servers
(https://elevenlabs.io/docs/api-reference/analytics/workspace/usage.md,
server list). The terms mention United States export controls.
Multilingual v2 does list "Arabic (Saudi Arabia, UAE)" as a language.
