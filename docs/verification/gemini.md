# Verification note: gemini

## What was built

The shared mastery pack `skills/gemini` (18 files, 17 sources), its
evals in `evals/gemini` (37 questions, 10 scenarios, a rubric) and its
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

## Checks

`node tools/validate-pack.mjs skills/gemini`, `node tools/check-lines.mjs`
and `node tools/check-org.mjs` were run; results are in the final commit
message of the branch.

## What remains

- Recipes in `omni-prompting.md` and the tells in `omni-faults.md` are
  marked as judgement: nothing was generated. The measurement log in
  `omni-faults.md` lists the questions the first briefs must answer.
- Pages not opened: thinking levels, batch, flex and priority inference,
  caching, Live API, the model pages of Neon, Hydrogen and Nano Banana
  3, music and speech guides, the prohibited use policy and the regions
  list. Facts from them are tagged only where another opened page
  stated them.
- The role packs of the holders do not yet link to this pack, so the
  generated agents do not load it until they do.
