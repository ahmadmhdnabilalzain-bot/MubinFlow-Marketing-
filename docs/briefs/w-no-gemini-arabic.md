ROLE: WORKER

# w-no-gemini-arabic: Gemini never touches Arabic

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 2 hours.

Read LEDGER 4me, 4mn, 4kg, 4fq, 4kl, 4lc first. Owner, on 4mn: "adjust
it in code. i dont wanna see gemini with arabic ever". Lines at most
80 chars, files about 300 lines, functions about 30. British spelling,
UAE only. Exports in packages start with marketing/Marketing/MARKETING_.
Every rule you add has a test that fails when it breaks: plant the
fault, record the failure, remove it, see it pass.

## The rule

No Arabic text is ever written, checked, judged, rated, transcribed
or put into a prompt for a Gemini model. Claude writes Arabic (Sonnet,
`arabic-editor`); Claude Opus checks it (`arabic-second`,
`claude-opus-5-5`, from `org/runtime.json`). Arabic speech is
transcribed by a non-Gemini service already in the code (ElevenLabs
speech-to-text if present; if none exists, the Arabic transcript check
is refused with "no transcriber for Arabic", never sent to Gemini).
Arabic lettering in a picture or film is never asked of a Google
generator: the code refuses an image or film prompt with Arabic
script, and lettering is laid over by code from text Claude wrote.

Measuring how public answer engines (Gemini among them) answer Arabic
questions about a client (`packages/ai-visibility`) is not Arabic
work by Gemini; leave it as it is and name it in your report.

## Where it is today (find the rest yourself)

- `packages/media-gen/src/stt-gemini.ts`, `stt-run.ts`: Arabic (Egypt)
  transcription by `gemini-transcribe-1`.
- `packages/media-gen/src/gemini-review.ts`: reviews that may carry
  Arabic lines; refuse a request whose text holds Arabic script.
- `google-image.ts`, `google-current-image.ts`, `google-film.ts`:
  refuse Arabic script in the prompt.
- Packs and agents: `skills/copywriter/SKILL.md` (line 33),
  `skills/copywriter/frameworks/localisation-transcreation.md` (line
  82, "the gulf-reader and Gemini"), `skills/media-generation/
  voice-arabic.md` (Gemini transcript and accent), and any other pack
  text that has Gemini read, rate or check Arabic. Rewrite to Opus as
  the second check. Regenerate agents (`npm run gen`).
- `packages/arabic-gate` is on the unmerged branch `claude/w-arabic`;
  that worker is moving its second seat to Opus. Do not edit it; your
  guard will cover it once both merge.

## The guard

A test in `tools/` (map it in `org/ledger-map/` as 4mn) that fails if:
1. `org/runtime.json` has an Arabic seat whose model is not Claude, or
   `arabic-second` is not `claude-opus-5-5`;
2. any source under `packages/*/src`, `tools`, `apps/web/src` both
   names a Gemini model or the Gemini relay and handles Arabic (scan
   for Arabic script, `ar-`/`"ar"` language codes, `arabic` names)
   outside an allow-list of exactly the files that refuse Arabic
   (with the refusal tested) and `packages/ai-visibility`;
3. any pack or agent file says Gemini reads, checks, rates or
   transcribes Arabic.
Plus unit tests that each refusal fires on Arabic script. Plant every
fault (a Gemini Arabic seat, an Arabic prompt to Gemini, a pack line).

## Checks and report

No paid calls. `npx vitest run` and
`NODE_OPTIONS=--max-old-space-size=6144 npx tsc --noEmit -p .` in each
package changed, `node --test tools/*.test.mjs`, `npm run -s check:a`,
`npm run -s gen:check`, `node tools/check-lines.mjs` (read the output),
validate-pack for each pack changed. Report the commit, files changed,
test counts and planted faults.
