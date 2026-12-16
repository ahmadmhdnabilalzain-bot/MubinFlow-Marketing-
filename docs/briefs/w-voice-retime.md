ROLE: WORKER

# Brief: the film re-times itself to the voice

Branch `claude/w-voice-retime`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

When a voice-over is replaced (English to Arabic, or a new take),
every scene, caption and sound cue moves to fit the new voice,
instead of a person re-timing the film by hand. Idea source:
https://github.com/Moh4696/cinematic-skill (MIT; do not run its
installer). Done when:

1. `packages/media-studio/src/retime.ts`: given a composition whose
   scenes are anchored to lines of the script, and the new voice's
   line timings (word or line start and end, as the edit suite's
   transcripts give them), it moves each scene's start and length
   to its line, keeps the visual minimum and maximum hold per scene
   (named constants), moves sound events and captions with their
   scene, and returns the new composition plus a report of each
   change. A line with no timing, or a scene the voice cannot fit
   inside its limits, is refused by name.
2. Anchoring: a scene says which script line it belongs to; map how
   compositions are written today (`packages/media-studio/src/`
   `route-composition.ts`, `sound-events.ts`) and add the smallest
   field that does it.
3. Synthesised sound effects already exist (`packages/studio/src/`
   `sound/`). Do not change `packages/studio`. If an effect the
   re-timed film needs is missing, list it in the report.
4. Tests in `packages/media-studio/tests/`: an English and an Arabic
   timing for the same script re-time one composition; scenes,
   captions and sound events land on their lines within one frame;
   each refusal fires.
5. Rules: a new file in `skills/sound-designer/frameworks/` on
   voice-led timing (when to re-time, the hold limits, what to check
   after) and one routing line in `skills/video-production/SKILL.md`
   and `skills/sound-designer/SKILL.md`. One new eval file under
   `evals/`.

## Scope

In: the files named above and `packages/media-studio/src/index.ts`
exports. Out: `packages/studio`, `packages/edit`,
`packages/video-tools`, `skills/motion-design`, `site-v3/`, every
other file.

## Checks to run

`pnpm --filter` the media-studio package `test` and `typecheck`,
`node tools/validate-pack.mjs skills/sound-designer`,
`node tools/validate-pack.mjs skills/video-production`,
`node tools/check-lines.mjs`, `npm run check`.

## Decisions made (all units)

- The idea comes from an open repository named below. You may read
  its README for the idea. Copy no code and no wording; write our
  own. Name it once as an idea source in the pack's `sources.md`.
- Extend what exists; do not duplicate it. Map the named existing
  files first and say in the report what you reused.
- One correct path: no silent fallback; refuse with a reason.
- GSAP is banned. UAE only: no other country's market or dialect.
  No compliance or certification claims. British spelling.
- Lines at most 80 characters, files under about 300 lines,
  functions under about 30. Packs follow
  `docs/standards/knowledge-pack.md`; evals go in new files only.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Report

Files changed, what you reused, test output summary, check results,
anything left open. Push to your branch only; open no pull request.
