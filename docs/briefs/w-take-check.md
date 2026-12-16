ROLE: WORKER

# Brief: every generated sound checks itself

Branch `claude/w-take-check`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

A generated voice line, sound effect or music bed is measured before
anyone uses it, retried once on failure, and labelled if it fails
twice. Idea source: https://github.com/mirli-ai/soundbox (MIT).
Done when:

1. `packages/media-gen/src/take-check.ts`: given a generated audio
   file and what was asked (kind voice, effect or music; script for
   voice; wanted length), it measures leading and trailing silence,
   silence gaps inside, clipping (samples at full scale), true peak
   and integrated loudness against the kind's target, length against
   the ask, and for voice the word error rate of a speech-to-text
   pass against the script (through the existing ElevenLabs
   speech-to-text wrapper if one exists in `packages/media-gen`; map
   it first). Each measure has a named threshold constant and a pass
   or fail with the measured number.
2. A wrapper runs a generation, checks it, retries once with a new
   seed on failure, and returns the take with its report, or the
   second take marked `failed check` with both reports. It never
   hides a failure.
3. Tests in `packages/media-gen/tests/` with audio made by FFmpeg
   (clean tone, clipped tone, long silence, wrong length) and a fake
   speech-to-text: each fault found, the clean take passes, retry
   and failure label work. No paid call in tests.
4. `skills/sound-designer/frameworks/generated-audio-faults.md` gains
   the measures, thresholds and the retry rule.

## Scope

In: the files named above and `packages/media-gen/src/index.ts`
exports. Out: `packages/studio`, `packages/edit`,
`packages/media-studio`, `skills/sound-designer/SKILL.md`,
`effects-vocabulary.md` (another worker owns it), every other file.

## Checks to run

`pnpm --filter` the media-gen package `test` and `typecheck`,
`node tools/validate-pack.mjs skills/sound-designer`,
`node tools/check-lines.mjs`, `npm run check`.

## Decisions made (all units)

- Ideas come from open repositories named below. Read the README
  for the idea; copy no code, wording or sound files. Name each once
  as an idea source in `skills/sound-designer/sources.md`.
- Extend what exists; do not duplicate. Map the named files first
  and say in the report what you reused.
- One correct path: no silent fallback; refuse with a reason.
- UAE only: Gulf (Emirati first) or Modern Standard Arabic and
  English. No compliance claims. British spelling.
- Lines at most 80 characters, files under about 300 lines,
  functions under about 30. Packs follow
  `docs/standards/knowledge-pack.md`; evals go in new files only.
- `skills/sound-designer/SKILL.md` belongs to another worker: do not
  edit it; put the routing line you want in your report and the
  lead adds it.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Report

Files changed, what you reused, test output summary, check results,
anything left open. Push to your branch only; open no pull request.
