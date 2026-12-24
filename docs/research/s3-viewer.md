# Scout report: a model that watches and listens

Since then: the model that watches our films is Google's Gemini; the
other makers' models here are not used.

Read on 2026-12-06 from the makers' own pages. Scout only: no
recommendation, no ranking. Each fact is `verified` (page read today),
`reported` (secondary source) or `not found`.

Short names for page addresses used below:

- G = https://ai.google.dev/gemini-api/docs
- C = https://platform.claude.com/docs/en
- O = https://platform.openai.com/docs
- All G pages were read in their `.md.txt` or `.md` form.

## Contents

1. Anthropic's interface today
2. Google's Gemini interface today
3. Other makers with a public interface (includes Doubao Seed 2.0 Pro)
4. Narrow tools that measure
5. What such a model is known to get wrong
6. Not found
7. Contradictions between sources

Files: s3-viewer-1.md holds sections 1 and 2, s3-viewer-2.md holds
sections 3 to 5; this file holds sections 6 and 7.

## 6. Not found

- Any Anthropic statement on audio or video input (list read lacks it).
- General Gemini audio language list; Arabic for the video models.
- Separate video or audio prices for Gemini 4 models.
- Per-model request limits for Gemini video models.
- Length of Google's paid-tier log retention.
- OpenAI video input; OpenAI audio length, languages, terms.
- Pronunciation scoring for Arabic, open or paid.
- Judder, flicker and banding tools other than VMAF CAMBI and the
  FFmpeg filters above.
- Doubao Seed 2.0 Pro: Arabic speech, audio input for Pro, price
  columns, longest video, UAE sign-up route, data processing page.
- Music tempo, key and mood tool details (Essentia, librosa, madmom
  not read in depth).

Pages that refused or failed: docs.mistral.ai audio page (error page);
learn.microsoft.com `.md` form returned a not-found page (the normal
page was read instead). Skipped for time: Gemini 3.1 Pro page, Nova 2,
Azure per-locale table, madmom, pyiqa, Whisper, Mistral Voxtral.

## 7. Contradictions between sources

- Inline video size: the table on the video page says "< 100MB"; the
  prose says "under 20MB total request size", and the command-line
  note says about 14 MB raw.
- Audio tokens: the audio page says 32 tokens a second; the media
  resolution page says 25 tokens a second.
- Video frame tokens: the video page says 66 (low) or 258 a frame;
  the media resolution page says 70 or 280 a frame.
- Audio quality: the video page says audio is processed at 1 Kbps;
  the audio page says it is downsampled to 16 Kbps.
- Argon: models page treats it as deprecated yet still lists it among
  the Gemini 4 models and gives it the same price as Carbon.
- Doubao: international catalogue says seed-2-0 models are in
  `eu-west-1`; the region page lists only `seed-2-0-lite` there.
- Doubao: base64 video limit given as under 50 MB and under 10 MB on
  the same page.
- Doubao: the Seed page says the series understands audio; the
  domestic audio list omits Pro.
