ROLE: WORKER

# FIX-VA-SPEECH-TYPE: media-gen test typecheck after va-speech-shot

Goal: on the integration branch, the media-gen typecheck (tsc over
src and tests) fails:
tests/film-voice-join.test.ts lines 117 and 130 report "Property
'voice' does not exist on type 'FilmTake'".

Done when the media-gen typecheck has no errors and the media-gen
suite passes. Fix it by typing the take that carries the voice
slice. For example, export from src/film-voice-join.ts a
`VoicedTake = FilmTake & { voice?: { file; from; to } }` (or
whatever shape the code really returns), return it from joinVoices,
and use it in the test. Do not use `any` or a cast that hides the
type.

In scope: packages/media-gen/src/film-voice-join.ts, its test,
storyboard-batch.ts only if its types must follow. Out of scope:
everything else.

Checks: `pnpm --filter @payroll/marketing-media-gen typecheck` (or
the package's tsc over its test config), `npx vitest run` in
packages/media-gen, `node tools/check-lines.mjs`. No paid calls.

Branch: claude/fix-va-speech-type, from
origin/claude/magical-wright-yhgtbn. Push there only; open no pull
request. Time limit: 30 minutes.

Report (send_message to session_01MHFn2qZfGw49HcEZ9PSRiG): the diff
in short, the typecheck output before and after, and the suite
counts.
