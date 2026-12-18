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

# Unit: w-motion-notes — Gemini Flash describes every video for Opus

Branch: `claude/w-motion-notes`. LEDGER 4or, 4os.

## Goal
Opus cannot watch video; today `tools/lib/claude-ask.mjs` `filmFrames`
cuts each film into 6 stills, which the owner rejects for motion. From
now on Gemini Flash watches each video and writes a detailed English
description; code measures the technical figures; Opus judges motion
from both. Gemini judges nothing and gives no score.

## Decisions (made; do not reopen)
1. Tool: `tools/lib/motion-notes.mjs` and CLI `tools/motion-notes.mjs`.
   Gemini Flash (the newest Flash the relay offers) through the relay
   host `mf-gemini-relay.mubinflow.workers.dev`, metered through
   `tools/lib/usage.mjs` (job `INT-motion-notes`). Node needs
   `NODE_USE_ENV_PROXY=1` for the relay key. This is the one Gemini
   exception (4or); English only, never Arabic text (4na).
2. Measured by code, never by Gemini: `ffprobe`/`ffmpeg` give frame
   rate (stated and average), duration, resolution, frame count and
   duplicated or dropped frames (e.g. `mpdecimate` count). Stored next
   to the description.
3. Store: `org/motion-notes/<sha256>.json`, keyed by the video's hash
   (the same hashes as the `.sha256` lists), with `measured`,
   `timeline[]` ({start, end, what, direction, speed, easing,
   smooth}), `sections` {smoothness, camera, transitions, text, loops,
   rhythm}, `words`, `model`, `date`. Rival videos stay in the private
   repo; only their notes are public text.
4. Minimum (4os): at least 300 words, plus 150 for every 10 seconds
   after the first 20; no timeline gap over 2 seconds; every section
   non-empty. A short one is asked again (up to 3 times), then
   reported, never used.
5. Judges: where a film is sent today (`filmFrames`, `floor-run.mjs`
   `filmAsMp4`, the `--film`/`--capture` path), Opus gets the notes and
   figures instead, for ours and every reference. A video with no valid
   note fails as a gap, never falls back to frames. Change only the
   judge input; the gate files belong to w-void-verdicts.
6. Order of runs: build and test now, then a pilot on 10 reference
   videos and 2 of ours. The full reference-library run waits until the
   lead says the recapture (w-hx-recapture) is merged.
7. Not a judge: list the tool in `org/reference-consumers.json`
   `exempt` with the reason. Judging stays held (4oj); make no Opus
   or other judge calls.

## Done when
Tests (plant each fault, see it fail, restore): a note below the floor,
with a 2-second gap or an empty section is refused; a judge input with
a video carries notes and figures and no frames; a video without a
note is a gap; figures come from ffprobe, not the model. Map rows 4or
and 4os `enforced`, debt rows removed. Live run `lab/w-motion-notes/`:
the pilot's notes, figures, word counts and cost.

## Out of scope
`tools/lib/visual-floor.mjs` and gate code, `packages/runner/**`,
`skills/**`, `org/visual-evidence.json`.

## Scope addition (LEDGER 4ot)
The rule covers every video in every service, ours and references:
social reels and stories, ads, UGC, films, website and app scroll
recordings, effects, shaders, cursors and any motion loop. Grep
`tools/` and `packages/` for every place a video (mp4, webm, mov) is
made, judged or shown to a judge, list them in the report, and route
each through the notes. A test lists those places and fails if a new
video path reaches a judge without notes.

## Full breakdown (LEDGER 4ou) — replaces the sections in decision 3
Measured by code: length, frame rate, resolution, aspect ratio, cut
count and cut times (ffmpeg scene detection), audio present, loudness
(ebur128), sample rate, dropped or duplicated frames.
Written by Gemini, each a required section: hook (first 3 s and why it
stops the scroll); shots (each: start, end, framing, camera move,
subject, action); captions and on-screen text (words, timing,
position, size, style, entry and exit); transitions (each: type,
time, duration); effects and VFX; SFX (each, timed, on a cut or an
action); music (style, tempo, energy curve, cuts on the beat or not);
voice-over (words, timing, tone, pace); colour and grade; typography;
pacing (cuts per second, where it speeds or slows); branding (logo,
product, name, when); call to action (words, timing); ending and loop.
A section may be "none" only when code confirms it (no audio track: no
SFX, music or voice-over). Arabic (4na): Gemini gives timing and
placement only; code cuts a still at each Arabic caption for Opus to
read, and Claude (Sonnet, metered) transcribes Arabic voice-over.
Tests: a missing section, an unconfirmed "none", Gemini Arabic text.
