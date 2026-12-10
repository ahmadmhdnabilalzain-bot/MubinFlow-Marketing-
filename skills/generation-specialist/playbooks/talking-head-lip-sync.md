# Playbook: talking head and Arabic lip-sync

Verified: 2026-12-10

## Trigger

An invented AI character speaks to camera in English or Arabic, for
more than a breath. Extends [speech to camera](speech-to-camera.md)
with the route we built in code (`packages/media-gen/src/lipsync-*.ts`).
Routes: `docs/benchmarks/routes/g08-talking-head.md` and `g20-*.md`.

## Inputs

The final script per language, the approved character still, the
`arabic-brand-sheet` for Arabic, the voice choice, the
`production-plan` row. No real face or voice without written consent
([people and consent](people-and-consent.md)).

## Steps

1. Write the script, final, before any voice. For Arabic the
   gulf-reader runs the attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`): two blind reads,
   back-translation, two dated Gulf sources per dialect phrase; plain
   Modern Standard where unsettled, and always for health, finance and
   religion. Done when the sheet is signed.
2. Plan the clips with `planSpeech`. It splits at sentence ends, adds
   half a second of silence each end, and refuses a model whose longest
   clip is not found. Speech over the clip limit is not stretched: the
   plan makes some shots cut-aways (product, place, hands, back of the
   head) with the voice running under them. Done when no face shot is
   over the limit of the chosen model.
3. Voice with ElevenLabs Eleven v4, language `ar` or `en`. Gulf voices:
   Hamad, Dana, Yousuf (narrator), Mohammed (Modern Standard with a
   Gulf tone). Not Khalifa: robotic rhythm. Numbers as words. Make 3
   takes with 2 voices; keep the take whose transcript matches.
4. Make the mouth, one of two ways: audio into a film model
   (Seedance 2.5, MAGI-2, Grok Video 1.5, Intone), or a silent clip of
   the character passed to Sync Lipsync 3 with the audio. Front-facing,
   mouth clear, no hand near the face. Set duration mismatch to cut-off
   or silence, never bounce.
5. Check with Gemini through the relay (cap USD 1 a unit): transcript
   against script with `transcriptDiff` (zero word errors for Arabic),
   `figuresLost` for prices and phone numbers, then mouth, teeth and
   hands scored 1 to 5 against the sound. `acceptClip` needs 4 or more
   on each. A second pair of eyes, not a native listener.
6. Compare candidates only on a proof: `rankByEvidence` ranks models
   that passed all checks; before a proof, no model is ranked and the
   first choice is Sync Lipsync 3 for Arabic (the only one that names
   Arabic) and a film model with audio for English.
7. Record the sheet: script, voice id, model, attempts, transcript
   diff, scores, cost. Never tell a client a native speaker checked it.

## Decision points

- The line is a price, name or figure: spoken figure checked in the
  transcript, or the line goes to a cut-away with on-screen text.
- Two attempts fail the mouth check: change shape (voice-over, back of
  head, hands busy), not the prompt.
- A clip over the model's limit: refuse; plan cut-aways.

## Quality gate

Script signed; clips within the model limit; transcript equal; mouth,
teeth, hands each 4 or more; attested-usage sheet for Arabic; the
cost recorded. Until a paid proof passes, the route is unproven and is
offered to the client as a draft, not a promise.

## Failure modes

- Teeth drift or mouth stretch in long clips: clip too long.
- Wrong accent: the voice sample sets it on v4; change the voice.
- Dialect phrase with fewer than two dated sources: replace it.
- Bounce mode plays the clip backwards.

## Effort

Two hours for one speaker, one script, two languages.
