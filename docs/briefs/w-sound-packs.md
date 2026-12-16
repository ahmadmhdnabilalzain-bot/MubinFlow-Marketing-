ROLE: WORKER

# Brief: brand sound packs and labelled effects

Branch `claude/w-sound-packs`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

A film asks for a sound by meaning ("tap", "success", "swipe",
"alert", "reveal"), and the client's brand picks the sound style
without any scene changing. Each effect carries labels that say when
to use it. Idea sources: https://github.com/romainsimon/uisfx (MIT,
CC0 audio) and https://github.com/wyzowl/sfx-kit (CC0). Done when:

1. A cue contract in `packages/studio/src/sound/`: a fixed list of
   meanings (at least 16) and at least four personality packs (for
   example calm, crisp, warm, bold) that each give every meaning a
   synthesised sound made with the kit's own synth (`synth.ts`,
   `dsp.ts`, `recipes.ts`, `kit.ts`; map them first). Existing cue
   names keep working unchanged.
2. Each sound carries labels: use for, avoid for, the moment the
   sound lands (`syncAt` seconds), the lengths it fits, and how far
   under a voice-over it sits (dB).
3. A composition or scene picks the pack in one place; tests render
   one cue list in all packs and check each file's length, level and
   that the packs differ measurably.
4. `skills/sound-designer/frameworks/effects-vocabulary.md` gains
   the meanings, packs, labels and how to choose a pack for a brand.

## Scope

In: `packages/studio/src/sound/` (new files, and edits to its
existing files where needed), new tests in `packages/studio/tests/`,
`effects-vocabulary.md`. Out: `packages/studio/src/index.ts` and
`packages/studio/src/families/` (another worker owns them; put the
exports you need in your report and the lead wires them),
`packages/media-gen`, `skills/sound-designer/SKILL.md`,
`generated-audio-faults.md`, every other file.

## Checks to run

`pnpm --filter @payroll/marketing-studio test` and `typecheck`,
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
