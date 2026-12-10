# Verification note: gemini

## What was built

The shared mastery pack `skills/gemini` (24 files, 46 sources), its
evals in `evals/gemini` (71 questions, 10 scenarios, a rubric) and its
entry in `org/packs.json`. Facts were read on 2026-12-10 from Google's
Gemini API documentation (now at aistudio.google.com/docs) and the
product's adapters in `packages/viewer-av` and `packages/media-gen`.
No paid call was made and no key was used.

## Coverage map

- Models, versions, deprecations: `platform-map.md`.
- Interactions API, structured output, state: `interactions-api.md`.
- Files API: `files-api.md`.
- Omni generation, prompting, edit and extend, faults:
  `omni-generate.md`, `omni-prompting.md`, `omni-edit-extend.md`,
  `omni-faults.md`.
- Pictures (Nano Banana 3 and 2.1): `nano-banana.md`.
- Watching and hearing film, viewer method: `watch-and-hear.md`,
  `viewer-method.md`.
- Audio, speech and music models: `audio-models.md`.
- Prices, quotas, rate limits: `prices-and-quotas.md`.
- Errors and recovery: `errors-and-recovery.md`.
- Terms, training, ownership, watermark: `terms-and-rights.md`.
- Arabic and the Gulf: `arabic-and-gulf.md`.
- What the adapters call today and lack: `adapters-today.md`.
- Part two (read 2026-12-10, no paid call): Live API `live-api.md`;
  speech generation `speech-generation.md`; the music guide
  `music-guide.md`; long video and audio `long-media.md`; SynthID
  `synthid.md`; thinking levels, output limits and the settings the
  adapters should send `thinking-and-output.md`.

## Checks

`node tools/validate-pack.mjs skills/gemini`, `node tools/check-lines.mjs`
and `node tools/check-org.mjs` were run; results are in the final commit
message of the branch.

## What remains

- Recipes in `omni-prompting.md` and the tells in `omni-faults.md` are
  marked as judgement: nothing was generated. The measurement log in
  `omni-faults.md` lists the questions the first briefs must answer.
- Pages not opened: the Live API tool-use, thinking and translation
  guides, the voice design and remixing guides, and the Decisions API.
  Google documents no detector call for SynthID; whether text from the
  API is marked is untested.
- Not run against a live key: Live session limits, the cost of
  re-reading earlier turns on Live, the tokens used at each thinking
  level and the Arabic quality of TTS and Lyria need a first real brief.
- The code changes (`thinking_level`, `max_output_tokens`) are a
  separate unit; `thinking-and-output.md` gives the values.
- The holder role packs do not link to this pack yet; the lead adds the
  links for all packs at once.
