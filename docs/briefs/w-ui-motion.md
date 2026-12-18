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

# Unit: w-ui-motion — UI walkthroughs and screen-flow motion in code

## Goal (LEDGER 4pb)
Vector and UI motion, product walkthroughs and custom motion are made
by our code, not by a video model. `packages/motion-html` has five
templates (logo reveal, kinetic type, lower third, captions, end
card). It has no template for a walkthrough: an app or site screen
sequence with a cursor, taps, scrolls and zoom-ins. Build it so an
agent can turn a client's real screens into a branded walkthrough
reel.

## Decisions
1. New templates in `packages/motion-html/src/templates/`, on the
   shared `scene.ts` look and the same runtime (no GSAP, no animation
   library, frame from time alone):
   - `screen-flow`: an ordered list of screens (local PNG or WebP
     captures, for example from `tools/capture.mjs`), each with a
     hold time and a move: cut, slide, crossfade or a zoom to a
     rectangle.
   - a cursor layer from `packages/cursor-library` (pointer, tap
     ripple, drag path, scroll) with eased paths;
   - `device-frame`: the flow placed in a phone or laptop frame, from
     `packages/mockup-studio` recipes where that works headless;
   - callouts: a highlight ring, a short label and an arrow, with an
     Arabic right-to-left mirror.
2. The input is sheet A of `docs/standards/video-sheets.md`: canvas
   and safe zones, colours, a second-by-second choreography with
   motion verbs, camera (zoom and pan as the virtual camera), on-screen
   words in quotes, and audio cues. Write a typed `WalkthroughSpec`
   for it; a spec that misses a part is refused.
3. Formats 16:9, 9:16 and 1:1; English and Arabic. Arabic is split by
   word, never by letter, and mirrors moves and the cursor's reading
   edge.
4. Audio: timed click and whoosh cues from the existing sound library
   (sound-effects pack or `org/horizonx-catalogue` sound rows held
   locally). Mixing uses ffmpeg. No generated music.

## Done when
Tests, each with a planted fault seen to fail: frame count and length
per format; the cursor reaches each target rectangle at its beat time
(within one frame); a zoom lands on its rectangle; Arabic mirrors;
a spec missing a sheet part is refused; two renders match frame for
frame.

Live run in `lab/w-ui-motion/`: a 12 s 9:16 walkthrough of our own
mubinflow.ae pages captured today (never a rival's site), in English
and Arabic, plus a 16:9 laptop version. File the MP4s' hashes, keep
the MP4s out of this repo (put them in the private repo through
`tools/references.mjs`), and give the paths. Make no judging calls
(4oj).

## Out of scope
`packages/media-gen/**` (w-gen-models), `tools/lib/motion-notes.mjs`
(w-motion-notes), judge and gate code, `packages/runner/**`.
