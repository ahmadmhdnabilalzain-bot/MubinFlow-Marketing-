ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-arabic-fix — Arabic checks that stop tripping workers, and
# Arabic speech-to-text that works

## Goal

The owner keeps seeing Arabic problems: workers' checks fail on Arabic
rules, and Arabic speech-to-text in films is off. Fix both at the
source, once. The rules stay exactly as strict (LEDGER 4mn: Gemini
never touches Arabic; 4or: Gemini Flash only describes videos, in
English). What changes is how they are enforced, so honest work never
trips them and no worker ever edits an Arabic check list again.

## Part 1: one guarded door, not a hand list

Today `tools/lib/no-gemini-arabic.mjs` scans every source file for a
Gemini word and an Arabic sign (the word "arabic", Arabic letters,
`'ar'`, `ar-XX`) in the same file, against a hand-kept
`SOURCE_ALLOWED` list. Any file whose comment says "refuses Arabic",
or a moved file, fails, and workers patch the list (it happened again
today on `claude/w-gen-models`).

Build instead:

1. One runtime guard every Gemini/Google relay call goes through (JS
   in `tools/lib/`, TS twin in `packages/media-gen/src/`, named the
   same way as their existing twins). It refuses, before any request
   leaves, a body whose text holds Arabic letters or an Arabic
   language code, and an audio/video task asking for Arabic output.
   Refusal is a thrown error with a clear message; no fallback.
2. Move every existing Gemini call site behind it. Find them with the
   existing `GEMINI_SRC` pattern; do not miss `tools/lib/motion-
   gemini.mjs`, the media-gen google routes, stt-gemini and
   gemini-role.
3. Replace the file-level co-occurrence scan with: (a) any source that
   reaches a Gemini endpoint (`GEMINI_SRC`) without going through the
   guard fails, named by file and line; (b) the seat checks of
   `org/runtime.json` and the pack/agent text scan stay as they are.
   The `SOURCE_ALLOWED` list goes. Comments and docs never count.
4. Tests: a planted direct relay call fails (a); a planted Arabic body
   sent through the guard throws; a comment saying "Gemini refuses
   Arabic" in a new file passes; moving a guarded file passes.

## Part 2: Arabic speech-to-text through fal

`tools/lib/motion-voice.mjs` calls ElevenLabs speech-to-text directly,
and the key on this environment lacks the `speech_to_text` permission
(401), so voice is off by default. fal.ai hosts the same ElevenLabs
Scribe: `fal-ai/elevenlabs/speech-to-text/scribe-v2` (input
`audio_url`, `language_code`, `keyterms`, `diarize`,
`tag_audio_events`; schema at
`https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=<id>`).
`queue.fal.run` is already authenticated by the proxy (send a dummy
`Key x` header; the proxy replaces it). Upload the sound to fal
storage the way `claude/w-gen-models` does, or with fal's storage
upload endpoint; read its current docs, don't guess.

- Route motion-voice through fal scribe-v2; drop the direct
  ElevenLabs call. Voice is ON by default again.
- Type the input and output with a snapshot of the schema.
- A film whose speech is not Arabic keeps the current behaviour.
- Tests with a recorded response; a missing-sound film gives null.

## Live run (required, LEDGER 4kg)

Run motion-voice on one real film from the references with Arabic
speech (use `MF_REFERENCES_DIR=/home/user/mubinflow-references node
tools/references.mjs pull` to get media; never commit rival media).
If none has Arabic speech, make a 10-second Arabic sample with the
ElevenLabs text-to-speech you can reach, transcribe it, and compare.
File the transcript JSON (text only) and the cost in
`lab/w-arabic-fix/`. Cost is cents; no other paid call.

## Out of scope

Prompt texts, packs, the Arabic gate's text checks (`tools/arabic-
gate.mjs`) unless a test there fails, judging (held), any generation.

## Done when

- `node --test tools/*.test.mjs` and the package tests pass on your
  branch merged with the latest keen-hawking.
- `grep -n SOURCE_ALLOWED tools` finds nothing.
- Planted faults reported as above; live transcript filed.
