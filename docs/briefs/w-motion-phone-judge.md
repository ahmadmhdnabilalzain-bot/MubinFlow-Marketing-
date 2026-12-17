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

# Unit: w-motion-phone-judge (LEDGER 4nt, 4nu, 4ny)

## Goal

The whole-list floor gate (`packages/contract/src/marketing-floor-all.ts`,
`packages/marketing/src/marketing/services/floor-all-judge.ts`,
`tools/lib/visual-floor.mjs`) scores aspects from still pictures. Pages,
stories and ads also need motion, interaction, speed and phone, which a
still cannot score, so every page, story and ad verdict fails today.
That is deliberate: nothing below the references is shown. Build the
judge for those four aspects so a piece can pass on evidence.

## Done when

1. Motion: a recording of our piece (capture.mjs `--video`, or the
   rendered MP4 for stories and ads) is compared with the motion
   recordings the evidence holds for each reference (entries' aspects
   motion pictures, fetched by hash via `tools/lib/references.mjs`).
   Measured facts first (frame-difference timing, easing smoothness,
   dead stops, stepping: reuse video-tools motion checks), then a
   Claude judge through `tools/lib/claude-ask.mjs` on contact sheets of
   both. Below the best reference on motion fails.
2. Interaction: hover and focus states and menu open, from
   `tools/visual-probe.mjs` facts for ours and the references.
3. Speed: lab metrics of our page (first load bytes, largest paint,
   layout shift) against the reference measures in the evidence; a
   number worse than the best reference fails, unless the evidence
   marks speed absent with a reason.
4. Phone: the 390 and 360 wide captures of ours against the
   references' phone pictures: first screen holds the main message and
   action, no overflow, tap targets at least 44 px, type sizes.
5. The verdict carries per-aspect scores for all four; a lying pass
   (aspect skipped) is refused. Tests for each with planted faults.
6. Live run today: the floor gate on one real page and one story from
   the repository, with the real evidence, filed in
   `lab/w-motion-phone-judge/` with cost. A capUsd of 10 for the run.
7. Map row 4nu: note in `org/ledger-map/4lc-4mx.json` evidence your
   tests.

## Out of scope

Changing the still aspects; capturing new references.

