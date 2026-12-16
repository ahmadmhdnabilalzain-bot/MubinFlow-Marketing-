ROLE: WORKER

# Brief: dead-air removal, smart cut and audiograms

Branch `claude/w-time-tools`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 90 minutes.

## Goal and done-when

Three tools in `packages/edit` that run FFmpeg through `src/ff.ts`
and measure their own output. Done when:

1. **Dead air** (`src/dead-air.ts`): `silencedetect` finds the
   pauses (threshold dB and minimum length given, defaults -35 dB
   and 0.6 s); a pure `keepRanges(silences, duration, margins)`
   keeps speech with a margin before and after (defaults 0.15 s and
   0.2 s); optional word timings plus a caller's list of filler-word
   indices also drop those words. The render joins the kept ranges
   (re-encoded, picture and sound in sync) and returns the kept
   ranges, a source-to-output time map and the measured duration,
   which must equal the sum of the kept ranges within one frame.
   Nothing guesses which words are fillers: the caller says.
2. **Smart cut** (`src/smart-cut.ts`): a frame-exact cut of an
   H.264 file that re-encodes only the frames from the cut point to
   the next keyframe and from the last keyframe to the out point,
   and stream-copies the rest, encoding the ends to match the
   source (profile, size, fps, pixel format). It checks the result
   has the expected frame count and first and last frames match an
   accurate re-encoded cut (`rgbFrames`, small tolerance). Any
   other codec, or a mismatch it cannot match, is refused with the
   reason and the advice to use an accurate cut. No silent switch.
3. **Audiogram** (`src/audiogram.ts`): a sound file becomes a video
   with a moving waveform (`showwaves`) over a solid colour or a
   given still image; sizes 1080x1920, 1080x1080, 1920x1080; wave
   colour, position and height given. The sound is carried through
   unchanged in level (measure integrated loudness before and after
   with `ebur128`, within 0.5 LU); the video's duration equals the
   sound's within one frame.
4. Every function takes input and output paths, returns a typed
   result with its checks, and throws with a plain reason on
   failure.
5. Tests in `tests/time-tools.test.ts` make footage and sound with
   FFmpeg `lavfi` (tone with gaps of silence, `testsrc2` with a
   short GOP), assert on measured output and on each refusal, and
   unit-test `keepRanges`. They pass.

## Scope

In: the three new files in `packages/edit/src/`, the new test
file, and a short section in `packages/edit/README.md`. Out: every
other file, including `src/index.ts` (the lead wires the exports),
`src/tools.ts`, `src/cut.ts` and all packs.

## Decisions made

- Our own code, written from FFmpeg's documentation. Do not copy
  code from any other repository.
- One correct path: no silent fallback; refuse with a reason.
- FFmpeg 6.1 is the floor (CI and this container run 6.1).
- Each file under about 300 lines, functions under about 30, lines
  at most 80 characters, British spelling.

## Checks to run

`pnpm install --frozen-lockfile` (never `npm install`), then
`pnpm --filter @payroll/marketing-edit test`,
`pnpm --filter @payroll/marketing-edit typecheck`,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Files changed, each tool's test output summary, the check results,
anything left open. Push to your branch only; open no pull request.
