# Scout report: viewer, part 1 of 2

Sections 1 and 2. Index in s3-viewer.md.

Short names: G = https://ai.google.dev/gemini-api/docs
C = https://platform.claude.com/docs/en

## 1. Anthropic's interface today

Current models named on C/models/overview.md: Claude Fable 5.2,
Opus 5.5, Sonnet 5.5, Haiku 5.5. verified 2026-12-06.

- Image input: verified, C/build-with-claude/vision.md. Formats
  JPEG, PNG, GIF, WebP. Quote: "Animations are unsupported, and only
  the first frame is used."
- Documents: verified, C/build-with-claude/overview.md lists "PDF
  support" (text, pictures, charts and tables in PDFs).
- Audio and video input: the feature list on
  C/build-with-claude/overview.md, the vision page and the models
  overview read today do not include audio or video as an input.
  I found no sentence that says they are refused; this is "the input
  list read does not include it", not "there is none". The Files
  page (C/build-with-claude/files.md) mentions video and audio only
  as files the code tool produces.
- Price (models overview): Fable 5.2 $8 in / $40 out per million
  tokens; Opus 5.5 $4 / $20; Sonnet 5.5 $2 / $10; Haiku 5.5 from
  $0.10 / $0.50. verified.

## 2. Google's Gemini interface today

### 2.1 Current models, names as written (G/models.md.txt)

Gemini 4 group (cards): Gemini 4 Carbon `gemini-4-carbon`; Gemini 4
Neon `gemini-4-neon`; Gemini 4 Hydrogen `gemini-4-hydrogen`; Gemini 4
Live `gemini-4-live`; Gemini 4 Live Translate `gemini-4-live-translate`.
Also listed under "All Gemini 4 models": Gemini 4 Argon `gemini-4-argon`
(Deprecated).

Gemini 3 group: Gemini 3.8 Flash; Gemini 3.8 Live; Gemini 3.8 Live
Extended Thinking; Gemini 3.8 Flash TTS; Gemini 3.8 Flash-Lite TTS;
Gemini 3.6 Flash; Gemini 3.5 Flash-Lite; Gemini 3.1 Flash-Lite;
Nano Banana 2.1; Nano Banana 2; Nano Banana 2 Lite; Nano Banana Pro;
Gemini 3.5 Transcribe; Gemini Omni Flash (video generation); Genie 4;
Gemini 3 Flash (preview); Gemini 3.1 Pro (`gemini-3.1-pro-preview`);
Gemini 3.5 Live Translate (preview); Gemini 3.1 Flash Live (preview);
Gemini 3.1 Flash TTS (preview). Gemini 2.5 models are listed; 2.5
Flash and 2.5 Pro are deprecated and route to newer models.
Also found: Gemini Decision 1 (`gemini-decision-1`), see 2.8.

### 2.2 Is there an "Argon"? verified

Yes, on Google's own pages: "Gemini 4 Argon", code `gemini-4-argon`
(G/models/gemini-4-argon.md.txt, also G/models.md.txt and G/pricing).
Status on those pages:

- Deprecated. "Effective December 15, 2026, it will no longer be
  available to select in Google AI Studio." API requests to it route
  automatically to `gemini-4-carbon` "at Gemini 4 Carbon rates".
- Same API schema, rate limits and Standard, Batch, Flex and Priority
  rates as Carbon; Carbon "can spend more thinking tokens".
- Inputs: text, image, video, audio, documents. Output: text.
  Context 1,048,576 tokens. Latest update shown: October 2026.
- Price as listed: $4.00 in / $20.00 out per million tokens, paid
  tier only; not on the free tier.

### 2.3 Which current models take video and audio in (verified)

The model pages list "Inputs" as follows (output is text for all):

- Gemini 4 Carbon, Neon, Hydrogen (and deprecated Argon): text, image,
  video, audio, documents (PDF, Office, OpenDocument).
- Gemini 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite, 3.1 Flash-Lite,
  3 Flash (preview): text, image, video, audio, PDF.
- Gemini 4 Live: audio, video, image, text (streaming, 128K context).
- Gemini 3.5 Transcribe: speech to text only (see 2.5).
- Gemini 3.1 Pro (preview): page not read.

### 2.4 Sending a file (G/video-understanding.md.txt)

| Method | Stated size | Stated use |
| --- | --- | --- |
| File API | 20 GB paid, 2 GB free | 100 MB+, 10 min+, reusable |
| Cloud Storage registration | 2 GB per file | persistent, reusable |
| Inline data | "< 100 MB" in table | under 1 minute, one-off |
| YouTube URL | n/a | public videos only |

- The same page says inline is for "videos under 20MB total request
  size"; see section 7.
- YouTube links: preview, "available at no charge"; public only (not
  private or unlisted); up to 10 videos per request on 2.5 and later.
  Free tier: no more than 8 hours of YouTube video a day.
- Uploaded files are deleted automatically after 48 hours
  (G/files.md.txt). External URLs up to 15 MB are named on the
  transcribe page (G/transcribe.md).
- Video formats: mp4, mpeg, mov, avi, x-flv, mpg, webm, wmv, 3gpp.
- Audio formats: wav, mp3, aiff, aac, ogg, flac, mpeg, m4a, l16,
  opus, alaw, mulaw, webm (G/audio.md.txt).

### 2.5 Length, sampling, sound (verified)

- Longest video: models with a 1M context "can process videos up to
  3 hours long by default (at low media resolution), or up to 1 hour
  long at high media resolution". Longest audio: "9.5 hours of audio
  per prompt".
- Sampling, default ("static"): "1 frame per second"; audio "processed
  at 1Kbps (single channel)"; a timestamp every second.
- Custom: `fps` in (0, 24]; clip with `start_offset` and `end_offset`;
  `content_layers` choose `frames`, `audio`, `transcript`. Default
  layers are frames and audio.
- Sound and picture together: the page says the model processes "both
  the audio and visual streams" and answers about both.
- Agentic mode (opt in, Gemini 4 models, 3.8 Flash, 3.6 Flash, 3.5
  Flash-Lite): the model chooses frames, rate and resolution itself;
  stated as "up to 88% more token-efficient and ~7% higher quality on
  long-form content".
- Resolution (G/media-resolution.md.txt): `low`, `medium`, `high`,
  `ultra_high` (per item). Video per frame: low and medium 70 tokens,
  high 280. "Video (Text-heavy): high, required only when the use case
  involves reading dense text (OCR) or small details".
- Audio: 32 tokens per second; non-speech sounds understood ("birdsong,
  sirens"); multi-channel mixed to one channel (G/audio.md.txt).
- Audio languages for the general models: not found (2.9).
- Gemini 3.5 Transcribe (G/transcribe.md): "85+ locales"; the table
  lists "Arabic (Egypt) `ar-EG`" and no other Arabic locale by name.
  Word timestamps, diarisation up to 8 speakers; audio up to 1 hour,
  30 minutes with diarisation or word timestamps.

### 2.6 Structured output (verified)

G/structured-output.md.txt: models can "generate responses that adhere
to a provided JSON Schema" (classification into predefined categories
is a named use). The audio page shows a JSON schema with an `enum`
for emotion (happy, sad, angry, neutral) applied to an audio file. The
page names Gemini 4 Carbon, Argon, Neon, Hydrogen and 3.8 Flash.

### 2.7 Price, rate limits, data, region

Prices per million tokens, paid tier (G/pricing.md.txt and model pages):

| Model | Input | Output | Free tier |
| --- | --- | --- | --- |
| Gemini 4 Carbon | $4.00 | $20.00 | not available |
| Gemini 4 Neon | $3.00 | $15.00 | not available |
| Gemini 4 Hydrogen | $1.50 | $7.50 | free of charge |
| Gemini 3.8 Flash | $0.75 | $3.75 | free of charge |
| Gemini 3.6 Flash | $0.75 | $3.75 | free of charge |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | free of charge |

- 3.8 Flash and 3.6 Flash: those prices run "through December 31,
  2026"; from 1 January 2027 input $1.50, output $7.50.
- The pages show one input price, with 3.5 Flash-Lite labelled
  "(text / image / video / audio)". No separate video or audio line
  was found for the Gemini 4 or 3.8 pages. A second price table on
  each page is half the first; the pricing page names a Batch API
  50% reduction (the table labels were not in the text read).
- Tokens per second: roughly 100 a second of video at default
  resolution, about 300 at high (video page).
- Rate limits (G/rate-limits.md.txt): per-model standard limits are
  "viewed in Google AI Studio"; the page text read gives tiers
  (Free, Tier 1 $250 cap, Tier 2, Tier 3) and spend limits per 10
  minutes (Tier 1 $10, Tier 2 $200, Tier 3 $200). Batch enqueued
  tokens in the first table: Carbon, Argon, Neon 5,000,000; Hydrogen
  3,000,000; 3.8 Flash and 3.6 Flash 3,000,000. Per-model requests
  a minute for the video models: not found on the page text read.
- Terms (G/terms.md.txt), paid services: Google "doesn't use your
  prompts (including ... files such as images, videos, or documents)
  or responses to improve our products". Google "logs prompts and
  responses for a limited period of time, solely for detecting and
  preventing violations" of the use policy; data "may be stored
  transiently or cached in any country in which Google or its agents
  maintain facilities". Free tier: content is used to improve
  products and "human reviewers may read" it. The length of the
  limited period: not found on the page read.
- United Arab Emirates: verified. "United Arab Emirates" is on the
  list of countries and territories where the Gemini API and Google AI
  Studio are available (G/available-regions.md.txt).

### 2.8 Gemini Decision 1 (verified, G/models/gemini-decision-1)

A model for the Decisions API that reads text, image, video, audio and
PDF and answers typed questions: yes/no (a probability from 0.01 to
0.99 and a confidence), single-select of 2 to 255 options, and a
rubric rating of 2 to 255 ordered levels. Up to 1,000 questions per
request over shared input up to 262,144 tokens; output tokens zero.
Price $0.10 per million input tokens (text, image, video, audio, PDF).
Rate limits (free): 200 requests a minute, 50,000 tokens a minute,
10,000 a day; Tier 1 1,500 requests a minute (rest not read).
How video and audio are sampled for it: not found on the page read.

### 2.9 Still not found for Google

- A list of audio languages for the general Gemini models. The only
  language table read is the one for Gemini 3.5 Transcribe.
- Maximum video length for Gemini 3.8 and 3.6 Flash, 3.5 Flash-Lite:
  the video page states one limit for "models with a 1M context";
  their context sizes were not read.
- Length of the logging period on the paid tier.

