# Verification note: video-editing

What was built: the shared pack `skills/video-editing/` (router,
twenty-six topic files, sources) and `evals/video-editing/` (questions,
scenarios, rubric). The shoot-facing file
`skills/video-production/editing.md` was cut down and now links here.

## Coverage map

- Story and pacing: choosing-takes.md, structure.md,
  rhythm-by-format.md, storytelling.md.
- Audio editing and mixing: dialogue-cleanup.md,
  mixing-and-loudness.md, loudness-standards.md.
- Colour correction and grading: colour-correction.md,
  colour-grading.md.
- Motion graphics and titles: motion-and-titles.md, arabic-titles.md.
- Media management: media-management.md.
- Export and delivery: export-and-delivery.md.
- Storytelling judgement: storytelling.md, structure.md.
- Creative problem-solving: problem-solving.md.
- Attention to detail: final-check.md.
- Inputs and artifacts: inputs.md, artifacts-picture.md,
  artifacts-look-and-titles.md, artifacts-sound-and-delivery.md.
- Round 4: colour-theory.md, sound-design.md, diagnosis-picture.md,
  diagnosis-sound.md, tool-map.md, scoring-sheet.md, feedback-notes.md,
  worked-decisions.md, worked-decisions-2.md.
- Round 6: cut-stages.md, long-form.md, variants-and-sound-off.md,
  broll-and-archive.md, music-direction.md.
- Added in round 2: cutting-craft.md, music-editing.md,
  sync-and-multicam.md, sound-finishing.md,
  colour-scopes-and-transforms.md, motion-numbers.md,
  conform-and-interchange.md.

## Checks

Run `node tools/validate-pack.mjs skills/video-editing` and the same
for the four role packs and `video-production`, then `npm run check`.

## What remains

Craft guidance is judgement and is tagged as such. Figures for Gulf
broadcasters and social platform loudness are not confirmed in a primary source
and are marked `[unverified]`. Finished files are listened to and looked at by
the viewer's report (`viewer-av`), `audio-check` and blind model viewers, never
claimed as heard by a person; the pack says where.
