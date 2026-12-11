ROLE: WORKER

# Round 46

Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message: what changed, checks run with their results, anything
left open.

## ST3. No person holds left in the rules

Branch base: `claude/r45-st2` (it holds round 45 ST2 and
`docs/standards/automated-review.md`). Read `LEDGER.md` 4er and
`automated-review.md` first: no person is in the loop, every check
is automated, and nothing ever says a person or a native speaker
checked the work.
Files: `docs/standards/quality-bar.md`,
`docs/standards/automated-review.md`, `docs/standards/hand-offs.md`,
`docs/standards/skill-matrix-*.md`, `skills/**` and `evals/**`
(any pack), `docs/assessment/confirmation/answers/cro-specialist*.md`
(links only). Not `packages/**`, `LEDGER.md`, `HANDOVER.md`,
`docs/briefs/**`.
1. `quality-bar.md` section 3: Arabic lettering is confirmed by the
   machine Arabic check and the reader panel, not a person.
2. Fix every link to the renamed `arabic-native-review.md` (now
   `arabic-reader-review.md`) anywhere in the repository files in
   scope.
3. Find every check that still waits for a person and replace it
   with an automated check, adding each to `automated-review.md`
   with its pass line:
   - a person using a screen reader → an automated keyboard and
     accessibility-tree walk of the main task in Chromium (every
     control named, reachable and operable by keyboard, focus
     visible, the task completed);
   - a real phone → the throttled phone profile in `site-judge`
     at 390 by 844 plus touch emulation, the task completed;
   - usability participants or interviews → blind model visitors
     given only the task (no brief, no code) who must complete it;
     record time, steps and where they stalled;
   - a person listening to a voice or a paid spot → speech-to-text
     read-back of the audio against the script, loudness measured,
     and the line avoided or left out where read-back fails;
   - a stranger trial of guidelines → the blind guide task already
     in `automated-review.md`.
   Leave a hold only where the client themself acts (the client's
   own approval, the client signing in to link an account); say so.
4. Historical files under `docs/assessment/**` and
   `docs/research/**` are records: do not rewrite them except the
   links in step 2.
Done when `node tools/validate-pack.mjs --all` passes,
`npm run gen` leaves no diff you did not commit, and
`node tools/check-lines.mjs` passes. No claim of compliance,
certification or regulator acceptance. British spelling. 90
minutes. Branch `claude/r46-st3`.
