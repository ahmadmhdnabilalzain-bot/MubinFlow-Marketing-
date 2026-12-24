# Scout report: viewer, part 2 of 2

Since then: the model that watches our films is Google's Gemini; the
other makers' models here are not used.

Sections 3 to 5. Index in s3-viewer.md.

Short names: O = https://platform.openai.com/docs

## 3. Other makers with a public interface

### OpenAI (O/models.md, O/models/gpt-audio-1.5.md, O/guides/audio.md)

- verified: "All latest OpenAI models support text and image input,
  text output". Video input: not found on the pages read.
- Audio in: `gpt-audio-1.5`, input text and audio, output text and
  audio, Chat Completions only; 128,000 context. Audio tokens $32 in /
  $64 out per million. Realtime and transcription APIs exist.
- File sending, longest audio, audio languages, structured output on
  audio, rate limits, data terms, UAE availability: not found (pages
  for these not read).

### Alibaba Qwen3-Omni (github.com/QwenLM/Qwen3-Omni, README, LICENSE)

- verified: processes text, images, audio and video; real-time
  streaming replies in text or speech. "119 text languages, 19 speech
  input languages"; the list of speech input includes Arabic.
- Open weights; licence file is Apache 2.0. Run by oneself. Price:
  not applicable to self-hosting; hosted price not read. Video length,
  sampling and limits: not found on the README read.

### TwelveLabs (docs.twelvelabs.io/v1.3)

- verified: video-only service. Pegasus is "a generative model for
  video-to-text"; Marengo makes embeddings and search. Plans on its
  pricing page: Free $0, Plus $29 a month, Pro $99 a month.
- Video length, sampling, audio languages, terms, UAE: not found.

### Amazon Nova (docs.aws.amazon.com, Nova user guide, version 1 page)

- verified for version 1 only: a single video per request; inline
  payload within 25 MB, or an S3 link up to 1 GB a file; 1 frame per
  second up to 16 minutes, then a fixed 960 frames. Nova 2 video guide
  and whether sound is heard: not read.

### Mistral

- docs.mistral.ai audio page: returned an error page; not read.

### Doubao Seed 2.0 Pro (second named model, added by the lead)

Read 2026-12-06. Short names: BP = https://docs.byteplus.com/en/docs/
modelark (international), VE = https://www.volcengine.com/docs/82379
(domestic), SB = https://seed.bytedance.com/en/seed2 (maker's page).

Name and existence (verified):
- SB writes "Seed2.0 Pro" (with Lite and Mini). VE model list
  (VE/1330310) writes `doubao-seed-2-0-pro-260215` and tags it
  "即将下线" (soon to be taken offline). Newer `doubao-seed-2-1-pro-260915`
  is listed there too.
- BP model catalogue writes `seed-2-0-pro-260328` (detail link
  `Id=seed-2-0-pro`). The international console also shows names
  in the form "Dola-Seed-2.1-turbo".

Inputs:
- verified, SB: the Seed2.0 series "natively supports unified
  understanding across video, image, audio, and text".
- verified, SB: "with its late-April update, Seed2.0 Lite now
  supports audio input". No such sentence found for Pro.
- verified, VE list: the audio-understanding section recommends
  `doubao-seed-2-1-lite`, `doubao-seed-2-0-lite`, `doubao-seed-2-0-mini`
  and does not list Pro; Pro sits in the visual-understanding list.
  This shows Pro is not named for audio; it does not prove it refuses
  audio. The BP catalogue table could not be read cell by cell.
- Video with its sound track heard together: BP says models that
  "support audio understanding" extract the audio track of a video;
  whether Pro does: not found.

Sending video (verified, BP/video-understanding):
- Files API: up to 512 MB in managed storage, up to 2 GB in the
  user's TOS bucket; stored 7 days by default (1 to 30).
- Base64: the page says under 50 MB in one place and under 10 MB in
  another; request body at most 64 MB. Public URL: at most 50 MB.
- Sampling: `fps` default 1, range 0.2 to 5; frames are tagged with
  timestamps ("4.0 second"). "The maximum token usage for a single
  video is 80K". Longest duration in minutes: not found.
- Audio files (BP/audio-understanding): up to 512 MB by Files API;
  a request totals at most 120 minutes; base64 or URL under 25 MB.

Other points:
- Speech languages, Arabic in particular: not found.
- Structured output: verified, JSON via `response_format`, marked
  "beta"; both model lists tag Pro with structured output.
- Price: BP/model-pricing is in USD per million tokens, with tiers
  [0,128]K and (128,256]K. The table text came out unaligned; figures
  beside `seed-2-0-pro-260328` read $3.00, $0.50, $0.10 and $6.00,
  $1.00, $0.20, but which column is input, output or cached input is
  not confirmed. Audio input is priced in its own table, not read.
  Domestic price in yuan: not read.
- Rate limits (verified, VE list): Pro, max 30,000 requests a minute
  and 5,000,000 tokens a minute; context 256K, input 224K, output
  128K. International limits: table unaligned, not confirmed.
- Countries: BP/availability lists "United Arab Emirates" among
  countries where BytePlus Model Service is available, "with the
  exception of Restricted Models". Whether Pro is restricted, and
  whether a UAE company can open an account, and on which platform
  (BytePlus or Volcengine): not found. Volcengine sign-up not read.
- Processing and storage: regions Johor (`ap-southeast-1`) and Dublin
  (`eu-west-1`); requests are "primarily routed" to the endpoint's
  region but "some requests may be routed to inference resources in
  other regions". Files held 7 days by default.
- Terms (verified, BP/video-understanding tip): processed images and
  videos "will be deleted from the ModelArk server"; ModelArk "will
  not retain user data such as images, videos, and text information
  you submit for model training". The separate data processing page
  was not located.
- Stated limits: video formats not all recognised ("cannot guarantee");
  raise `fps` (to 5) for fast change; lower it for counting people.

### Side by side (v = verified, r = reported, nf = not found)

- Name on maker's page: Argon v `gemini-4-argon`, deprecated;
  Seed 2.0 Pro v `seed-2-0-pro-260328` / `doubao-seed-2-0-pro-260215`.
- Video in: Argon v yes; Seed v yes.
- Audio in: Argon v yes; Seed nf for Pro (Lite yes, v).
- Sound with picture: Argon v yes; Seed nf for Pro.
- Video sent by: Argon v file, inline, link; Seed v file, base64, link.
- Largest file: Argon v 20 GB (File API); Seed v 2 GB.
- Longest: Argon v 3 h at low resolution; Seed nf (80K token cap).
- Sampling: Argon v 1 frame/s, up to 24; Seed v 1, range 0.2 to 5.
- Arabic speech: Argon nf (general); Seed nf.
- Structured output: Argon v; Seed v (beta).
- Price: Argon v $4 in/$20 out; Seed nf (columns unaligned).
- Rate limits: Argon nf per model; Seed v 30,000/min, 5M tokens/min.
- UAE: Argon v on region list; Seed v on list, Pro status nf.
- Data not used for training: Argon v on paid tier; Seed v stated.
- Where processed: Argon nf; Seed v Johor or Dublin, may be rerouted.

## 4. Narrow tools that measure

- SyncNet (joonson/syncnet_python): measures audio-to-video offset and
  who is speaking. Run: Python demo, CPU or GPU, downloads a model.
  Licence: MIT-style text in LICENSE.md; weights terms not read.
- PySceneDetect: cuts and scene changes. Run: Python library and
  command line. Licence: BSD 3-Clause.
- FFmpeg filters: see below. Run: command line. Licence: not read.
- Netflix VMAF (libvmaf): full-reference quality, plus CAMBI banding.
  Run: C library, Python, FFmpeg filter. Licence: BSD+Patent.
- DOVER: no-reference quality (aesthetic and technical). Run: Python,
  ONNX script. Licence: S-Lab License 1.0, non-commercial.
- Essentia: audio analysis and music information retrieval. Run: C++
  with bindings. Licence: AGPL v3.
- librosa: audio analysis in Python. Licence file: not read.
- Azure pronunciation assessment: accuracy, fluency, prosody, to
  phoneme level. Run: Speech SDK, paid, priced as speech to text.

All verified from the repositories or pages named, 2026-12-06.

- SyncNet README: "removing temporal lags between the audio and
  visual streams" and "determining who is speaking amongst multiple
  faces"; the demo prints "AV offset" and "Min dist".
- FFmpeg filters (ffmpeg.org/ffmpeg-filters.html): `freezedetect`
  (frozen picture), `idet` (interlacing), `scdet` (scene change),
  `siti` (ITU-T P.910 spatial and temporal information),
  `signalstats`, `blurdetect`, `bitplanenoise`, `vmafmotion`, `psnr`,
  `ssim`, `libvmaf`; audio `silencedetect`, `ebur128` (loudness).
  A black-frame filter and a flicker or judder filter: not found by
  name on the page text read.
- Essentia: the README read says AGPL and "audio analysis and
  audio-based music information retrieval"; tempo, key and mood
  algorithms were not confirmed on the README read. librosa and
  madmom were fetched but not read for tempo detail.
- Azure: the page says pronunciation assessment gives "feedback on
  the accuracy and fluency of spoken audio", has prosody scoring and
  phoneme granularity, and "costs the same as speech to text" at
  standard pricing. Whether Arabic is supported for it: not found; the
  language page lists Arabic locales for speech to text but the
  per-feature column could not be read in the flattened text.
- Open pronunciation scoring for Arabic and English: not found.

## 5. What such a model is known to get wrong

From the makers' own pages:

- Fast motion and quick cuts: Google video page: the 1 frame a second
  default "may miss details in videos with rapid motion or quick scene
  changes"; "fast action sequences might lose detail".
- Small text: Google media resolution page: dense text or small
  details in video need `high` resolution (280 tokens a frame).
  Anthropic: "might hallucinate or make mistakes when interpreting
  low-quality, rotated, or very small images under 200 pixels".
- Counting: Anthropic vision page: counts are approximate, "especially
  with large numbers of small objects". Google: not found.
- Timing precision: Google transcribe page: word timestamps "may
  degrade overall transcription accuracy". Google video page: a
  timestamp every second in default mode. Anthropic: coordinates are
  "approximate" (images). Precision of timings in video: not found.
- Long files: Google: agentic mode "may increase Time to First Token
  and total token usage on short clips (<5 minutes)"; audio beyond
  limits on Transcribe is truncated "while still returning status:
  completed". Anthropic: not applicable.
- Non-English speech: Google and Anthropic limitation sections read
  say nothing about it; Transcribe advises language hints "to
  maximize accuracy". Not found as a stated limitation.
- Anthropic also states Claude "cannot determine whether an image is
  AI-generated".

