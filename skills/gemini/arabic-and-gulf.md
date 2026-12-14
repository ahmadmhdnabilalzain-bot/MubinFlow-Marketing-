# Arabic and the Gulf

Verified: 2026-12-14. Pages: [S1][S2][S13][S14]. Gulf content rules and
dress, calendar and culture sit in the shared packs; this file holds
what changes for Gemini [judgment unless tagged].

## What the platform says

- Omni: English fully supported; other languages not evaluated and may
  work with varying results [S1]. Arabic speech, Arabic on-screen text
  and Gulf accents therefore carry no promise [S1].
- An unsupported-language prompt can return a `language` block [S14].
- Nano Banana lists "advanced text rendering" for infographics, menus
  and marketing assets but names no language [S13].
- `gemini-3.8-flash-tts` covers regional dialects across 130
  languages and `gemini-3.8-flash-lite-tts` 101 languages; the pages
  read do not name Gulf Arabic as a voice style [S2]. Measure before use.
- `gemini-3.5-transcribe` offers automatic language detection, speaker
  diarisation, word timestamps and custom vocabulary [S2][S17].

## Rules for work

1. Write prompts in English. Describe Arabic needs in English: "a
   storefront sign in Arabic reading ..." gives the model words it
   knows; paste the exact Arabic string inside quotation marks.
2. Do not trust Arabic lettering in a generated film or picture. Arabic is right
   to left, joined and shaped; a generator may reverse, disconnect or invent
   letters. Treat any Arabic in the frame as unverified until it has passed the
   attested-usage check (the gulf-reader's attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`)), and prefer adding it in the
   edit as live text.
3. Do not rely on Omni for Arabic speech. Use the product's voice route
   for Arabic lines and mix them in the edit.
4. For a viewer reading Arabic speech or text, ask for a quote and its
   time, then have the Arabic editor check the quote; a viewer is not
   the final reader.
5. Gulf settings and dress: say what you want in plain terms (a clean
   white kandura, an abaya in a stated colour, a majlis with specific
   furniture, a villa in a stated district). Never leave it to default:
   generators drift to a generic or stereotyped Middle East. Check every
   output against `../uae-market/SKILL.md`.
6. Calendar: Ramadan evening scenes (iftar), Eid, National Day and the
   summer heat change light and clothing; state them. Do not show
   alcohol, pork or public intimacy in a UAE ad (`../compliance/
   SKILL.md`).
7. Faces and public figures: a likeness of a ruler or a national symbol
   is never generated.
8. Right-to-left text in reference images: keep it as a separate layer
   (Nano Banana 3 layer decomposition, `nano-banana.md`) and re-set the
   type after generation [S13][judgment].

## Where each model names Arabic (pages read 2026-12-14)
[S14611][S14615][S14623]

- Nano Banana 3: the image page lists Arabic as `ar-EG` among the
  languages for best performance, with English, German, Spanish
  (Mexico), French, Hindi, Indonesian, Italian, Japanese, Korean,
  Portuguese (Brazil), Russian, Ukrainian, Vietnamese and Chinese. It
  gives no Gulf form, and no promise about letter joining.
- Gemini Transcribe 1: the sample table shows Arabic (Egypt), `ar-EG`
  only; detection and code-switching are claimed across 93 languages.
- Omni: English only is evaluated.
- So a UAE Arabic job is always a measurement, never a promise: the
  first brief must produce the dated rows below.

## Choosing

- Arabic in a picture: Nano Banana 3 for the scene, then set the
  Arabic as live text in the edit; use the model's lettering only for
  a throwaway concept frame.
- Arabic speech in a film: not Omni; the voice route, mixed in the
  edit.
- Arabic captions from a recording: Transcribe 1 with the Arabic
  editor reading every line; cross-check with a second reading only
  where a price or claim is spoken.
- A brief that names a Gulf accent: a human reader or the Gulf
  reader panel decides; no Google page lets you promise it.

## What to measure on the first Arabic brief

- Does Omni render a short Arabic word, as a sign, correctly joined?
- Does Omni speak a short Arabic line, and which accent?
- Does `language` block an Arabic prompt?
- Do the TTS models offer a Gulf-sounding voice?
Record each as a dated row in `omni-faults.md`; until then every
Arabic claim above is unproven.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

Re-read 2026-12-14 [S17413][S17412]:

- TTS takes text only and the pages name no dialect setting, so a Gulf read
  comes from the voice and the written colloquial script.
- Music prompts for artist voices are blocked; do not brief a track
  "in the voice of" a singer [S17412].
- Measure Arabic accuracy with the gulf-reader check; the pages give
  no figure.
