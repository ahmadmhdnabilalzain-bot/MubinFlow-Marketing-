ROLE: WORKER

# FIX-FILM-DESCRIBE: a film order finishes

## Goal

A social order that makes a `film` (cap-soc-film) or a `made` piece
(cap-soc-3d) must reach the seat and creative-director review and
finish, not stay `held`. Two live runs stopped at the same place: the
written description of the film (tools/lib/motion-gemini.mjs
describeFilm -> describeVideo, Gemini Flash through the owner's relay,
tools/lib/gemini-door.mjs).

- cap-soc-film: describeFilm errored 4 times "at 16384 tokens out",
  so the note fell short and the piece stayed held.
- cap-soc-3d: the same step stopped with "no key".

## Done when

1. You found and fixed the cause of the 16384 output stop. Likely
   causes: the model's thinking budget eating the output limit, a
   schema asking for too much text, or no response cap per field.
   Fix the request (for example a thinking budget, a tighter note
   schema, or a raised maxOutputTokens with a measured reason), not the
   note's validity rules (noteProblems) and not the 4mn Arabic door.
2. "no key" is explained. Find where the key or relay is read. If it is
   an environment gap, make the error name the missing setting in
   plain words and say so in the report; never add a key to the repo.
3. The film step asks for a one-face speaker portrait. cap-soc-film's
   face-hold measure failed because its speaker picture had 2 faces.
   Add that to the speaker prompt and a check that refuses a
   multi-face portrait before the voice binding.
4. The mouth-sync and face-hold measures run inside the order. They
   read "not run" because libegl1 and libgles2 were missing; install
   them here (apt-get) and make the step say plainly when they are
   missing instead of recording a silent "not run".
5. Live: one real film order through the coded flow
   (tools/social-film-live.mjs) reaches the review and finishes, or
   the report names the exact remaining blocker. File the run under
   docs/verification/film-describe.txt. Paid calls are allowed
   (LEDGER 4vx, no cap): report the spend.

## Rules

- Lines at most 80 characters; files under about 300 lines;
  functions under about 30.
- Never weaken a test, gate or ban. Gemini never touches Arabic
  (4mn). Workers never call visuals good (4tr).
- British spelling. UAE only. No client names in pushed files.

## Checks

node --test tools/social-film*.test.mjs tools/social-genfilm*.test.mjs
tools/motion-gemini*.test.mjs tools/no-gemini-arabic*.test.mjs; node
tools/check-lines.mjs; node tools/build-pool.mjs --check; node
tools/pool.mjs ingest-check.

Branch `claude/fix-film-describe`; push there only; no pull request.
Time limit 90 minutes. Report: cause, fix, live result, spend, checks.
