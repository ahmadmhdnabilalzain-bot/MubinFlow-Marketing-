# Scout report: viewer, part 2 of 2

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

