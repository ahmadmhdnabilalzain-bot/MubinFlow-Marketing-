ROLE: WORKER

# Brief: round 13 (blind scores, one consistent pack)

Owner direction (`LEDGER.md` 4dm, 4ca, 4db, 4dc, 4do): Higgsfield
mastery to 10 of 10, measured, not described. Round 11 wrote blind
answers in `docs/assessment/higgsfield/answers-*.md` from the packs
alone. Round 13 scores them and removes the contradictions the
answerers met.

## Rules for every unit

- Lines at most 80 characters, files about 300 lines. British
  spelling. No claim of compliance or certification.
- Checks: `node tools/check-lines.mjs`; for pack files
  `node tools/validate-pack.mjs --all` and `npm run -s gen:check`
  (after `pnpm install --frozen-lockfile`).
- Time limit 90 minutes. Branch `claude/r13-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## Scoring (BS): strict, as a 20-year senior would mark

Score each answer against its rubric, line by line, 0 to 3 a line
(0 missing or wrong, 1 named but thin, 2 right, 3 right with the
senior's reason and numbers). Turn the total into a mark out of 10.
Quote the answer's words for every mark below 3 and name the pack
file that should have carried the missing point. Do not read the pack
to fill a gap for the answerer; mark what the answer says. End with a
table: scenario, mark, the three biggest gaps, and the four mastery
areas (knowing the tools, knowing why, using the tools, proven
mastery) each with a mark out of 10 and the evidence. Out:
`docs/assessment/higgsfield/scores-<set>.md`. Touch nothing else.

- **BS1** `answers-hf.md` against
  `evals/generation-specialist/rubric-hf.md`.
- **BS2** `answers-hs*.md` and `answers-method-*.md` against
  `rubric-hs.md` and `rubric-method.md`.
- **BS3** `answers-bar.md`, `answers-media-repos.md`, `answers-4k.md`
  against `rubric-bar.md`, `rubric-media-repos.md` and
  `evals/higgsfield/rubric-4k.md`.

## Pack consistency (PC1)

Make `skills/generation-specialist/` and `skills/higgsfield/` say one
thing on each of these, following the ledger:
- Drafts and cheaper tiers: no draft or Flash tier on client work
  (4db). Rewrite the 480p draft steps in
  `higgsfield-recipe-seedance.md`, `film-from-a-still.md`,
  `settings-and-cost.md`, `skills/higgsfield/SKILL.md` principle 6
  and any other file that still teaches them.
- Seedance 2.5 and 4K: settle from the dated pages in
  `docs/benchmarks/higgsfield/` and the live-schema notes; one
  statement everywhere, and no 4K unless the client asks in writing
  (4dc).
- Topaz: dropped (4do). Remove it as a route; name the fal.ai or
  Higgsfield upscale routes in `docs/benchmarks/makers/`
  `finish-upscale.md` instead.
- Happy Wan: add an entry to `skills/higgsfield/` from
  `docs/benchmarks/higgsfield/happy-wan-api.md` and the maker study;
  make the Wan 3.0 and Happy Wan lengths agree across both packs.
- `evals/generation-specialist/scenarios-method.md` PM11 points the
  agent at `docs/benchmarks/`, which an agent cannot read: give the
  scenario the facts it needs inline.
List every change in your report. Do not touch `docs/assessment/`.
