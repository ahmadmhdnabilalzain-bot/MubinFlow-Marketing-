# Arabic and the Gulf

Verified: 2026-12-14. Pages: [S1][S2][S13][S14]. Gulf content rules and
dress, calendar and culture sit in the shared packs; this file holds
what changes for Gemini [judgment unless tagged].

**The rule (`LEDGER.md` 4mn): Gemini never touches Arabic.** No Arabic
text is written, checked, judged, rated, transcribed or put into a
prompt for a Gemini model. Claude writes Arabic and Claude Opus checks
it; ElevenLabs Scribe transcribes Arabic speech; lettering is laid over
by code. The product's adapters refuse Arabic script. The platform
facts below are kept to explain why, not as a route.

## What the platform says

- Omni: English fully supported; other languages not evaluated and may
  work with varying results [S1]. Arabic speech, Arabic on-screen text
  and Gulf accents therefore carry no promise [S1].
- An unsupported-language prompt can return a `language` block [S14].
- Nano Banana lists "advanced text rendering" for infographics, menus
  and marketing assets but names no language [S13].

## Rules for work

1. Write prompts in English, with no Arabic script in them (the
   adapters refuse it). Describe the scene in English and leave the
   sign blank; the Arabic is laid over in the edit by code, from text
   Claude wrote.
2. Do not ask for Arabic lettering in a generated film or picture.
   Arabic is right to left, joined and shaped; a generator may reverse,
   disconnect or invent letters. Any Arabic in the frame is unverified
   until it has passed the attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`); add it in the edit
   as live text.
3. Do not rely on Omni for Arabic speech. Use the product's voice route
   for Arabic lines and mix them in the edit.
4. A Gemini viewer is never given Arabic speech or Arabic text to read.
   Claude Opus reads Arabic frames and the Arabic editor checks the
   quote.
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
