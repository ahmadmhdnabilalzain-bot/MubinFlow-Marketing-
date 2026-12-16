ROLE: WORKER

# Brief: an open Emirati voice, tested against our shortlist

Branch `claude/w-voice-candidate`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 90 minutes.

## Goal and done-when

Audar-TTS (https://github.com/AudarAI/Audar-TTS-V1) claims Emirati
and Gulf Arabic. Find out whether its free "Flash" tier can join our
voice shortlist. Done when:

1. **Licence first.** Read the full Flash licence text (not the
   README summary). If it does not clearly allow commercial use in
   client advertising, stop here, record why in the shortlist file
   and report. Do not run the model.
2. **Run it in your own container only**, on CPU, from the official
   source, after reading any install script before running it. No
   GPU studio changes, no new image. If it cannot run on CPU inside
   the timebox, record that and stop.
3. **Samples.** The same four Emirati lines (a greeting, a price in
   dirhams, a product name, a call to action; write them, plain and
   true, no superlatives) spoken by Audar Flash and by the two best
   Emirati voices in `skills/sound-designer/frameworks/`
   `gulf-voice-shortlist.md` through our ElevenLabs connection
   (`packages/media-gen` eleven-speak; at most 1 USD of ElevenLabs
   use in total). Commit them as MP3 to `lab/voice-ab/` with names
   that hide which system made which (a key file `lab/voice-ab/`
   `KEY.md` says which), for the owner to judge blind.
4. **Machine measures** for each sample: ElevenLabs speech-to-text
   word error rate against the script, loudness, clipping, length.
   Table in `lab/voice-ab/MEASURES.md`. These measure clarity only;
   say so. The owner's ears decide.
5. `gulf-voice-shortlist.md` and `speech-models-and-settings.md`
   record Audar Flash as a candidate pending the owner's blind test,
   with the licence finding and the measures.

## Scope

In: the files named above. Out: every other file, including
`engines/`, `packages/`, `skills/sound-designer/SKILL.md`.

## Checks to run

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
