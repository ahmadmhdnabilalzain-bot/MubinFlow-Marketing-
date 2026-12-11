ROLE: WORKER

# Brief: round 15 (second blind test, loose ends, routing)

Owner direction (`LEDGER.md` 4dm, 4dn, 4db, 4dc, 4do, 4dp):
Higgsfield mastery to 10 of 10, measured; far more parallel work.
Round 14 closed the gaps the first scores found. Round 15 measures
again with fresh blind answers, ties off the loose ends round 14
reported, and refreshes model routing by price and quality.

## Rules for every unit

- Touch only the files your unit names. A fix that belongs in another
  file goes in your report, not into the file.
- Facts carry a source and a date, or a `[judgment]` tag. Repo claims
  no maker page confirms stay "not found" or "to test".
- Ledger rules win: no draft, Flash, Lite, Mini or 480p pass on
  client work (4db); no 4K unless the client asks in writing (4dc);
  Topaz is dropped (4do); no paid generation (4cy, 4cn).
- Lines at most 80 characters, files about 300 lines. British
  spelling. No claim of compliance or certification.
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, then
  `node tools/validate-pack.mjs --all` and `npm run -s gen:check`;
  for code, the package's `npm run -s typecheck` (it includes the
  tests' tsconfig) and `npx vitest run`, and the root
  `npm run typecheck`.
- Time limit 90 minutes. Branch `claude/r15-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## Second blind answers (RA)

Answer eval scenarios as the agent would, reading only
`skills/generation-specialist/`, `skills/higgsfield/` and the shared
packs their `SKILL.md` files link. Do not open any `rubric*.md`,
anything in `docs/assessment/` or anything under `docs/benchmarks/`.
Write each answer in full, as the agent would hand it over, with
numbers, settings, a dated estimate and the accept checks. Out:
`docs/assessment/higgsfield/answers-<set>-r2.md`, one section per
scenario, ending with the pack files you used. No scoring.

- **RA1** `evals/generation-specialist/scenarios-hf.md`; set `hf`.
- **RA2** `scenarios-hs.md`; set `hs`.
- **RA3** `scenarios-method.md`; set `method`.
- **RA4** `scenarios-bar.md`, `scenarios-media-repos.md` and
  `evals/higgsfield/scenarios-4k.md`; set `bar-media-4k`.

## Loose ends

- **KL1 Kling 4.0 limits.** Files: `packages/media-gen/src/`
  `prompt-limits.ts`, `prompt-dialect-plain.ts`, and
  `packages/media-gen/tests/prompt-dialect-kling.test.ts`. Set the
  Kling limit from `skills/generation-specialist/frameworks/`
  `makers-video-kling-minimax.md` (the 4.0 page: 26,000 characters
  in English, 11,000 in other languages; keep an advised length if
  the maker file gives one, else say none). If the limit needs the
  language, add it the simplest way and test both. Fix the stale
  header in `prompt-dialect-plain.ts` (Kling's guide is now read).
- **BW1 banned words into the fault lists.** Files:
  `skills/generation-specialist/frameworks/fault-causes-film.md`
  and the cases file for film faults beside it, and
  `packages/media-gen/src/lint-film-vocab.ts` with its test. Take
  the banned-wording and banned-filler lists from
  `frameworks/film-lessons.md` and `prompt-method-2.md`: each word
  with the fault it causes. In code, add only words the pack marks
  as a rule, as warnings, never errors; words marked "to test" stay
  out of code.
- **FE1 Film Editor hand-off.** Files: `skills/film-editor/` only.
  Add the timeline hand-off from the generation side, from
  `skills/generation-specialist/frameworks/film-lessons.md` section
  6 and the accept rows (frame 0 and last frame) in
  `playbooks/settings-and-cost.md`: what the editor receives per
  clip, what it checks before cutting, and how a fault goes back.
  Read-only on the generation pack.
- **LK1 cross-links and the ratio slip.** Files:
  `skills/generation-specialist/frameworks/prompt-method-evidence.md`,
  `playbooks/make-a-full-film.md`,
  `frameworks/picture-prompt-anatomy.md` (one see-also line to
  `picture-lessons.md` only) and `frameworks/film-prompt-anatomy.md`
  (one see-also line to `film-lessons.md` only). Where the plan
  block says "format line: ratio", make it a setting in the plan
  block and never words in the prompt, matching rule N6 in
  `prompt-method-2.md`.

## Routing and prices

- **MR1 route by price and quality.** Files: new
  `docs/benchmarks/makers/routing-refresh.md`. For each job type in
  `skills/generation-specialist/frameworks/model-families.md`
  (picture, edit, film from words, film from a still, speech,
  upscale, lip-sync, voice), compare the best-quality route on
  Higgsfield, the maker's own API and fal.ai: price per unit with
  date and source from `docs/benchmarks/makers/` and
  `docs/benchmarks/higgsfield/`, quality evidence, limits, and one
  recommended route under 4db (best model per job). Gaps stay
  "not found". End with the list of pack and code changes the table
  implies, for the lead to brief. Do not edit packs or code.
- **SY1 Sync billing.** Files: `docs/benchmarks/makers/`
  `finish-sync.md`. From Sync's own pages, find whether a job that
  ends with no change (NO_OP or the like) is billed, the minimum
  billed length, and rounding. Dated, sourced, or "not found".

## Independent questions (IQ)

Our scenarios are written by the packs' own authors, so a high score
shows a pack answers its own tests. Write new scenarios without
reading `skills/` or `evals/` (other than the one scenarios file
named below, for its format only) or `docs/assessment/`. Work from
the makers' and Higgsfield's own pages (`docs/benchmarks/` and the
live web) and from what a senior producer in the UAE meets on real
briefs. Each scenario: a client brief in a few lines, what the agent
must hand over, and a rubric of five to eight lines, each with what
0, 2 and 3 look like and the dated source behind it. Format as in
`evals/generation-specialist/scenarios-hf.md`.

- **IQ1** pictures and edits: ten scenarios (IQ1-1 to IQ1-10) in
  `evals/generation-specialist/scenarios-iq-pictures.md` and
  `rubric-iq-pictures.md`.
- **IQ2** film, speech and sound: ten scenarios (IQ2-1 to IQ2-10) in
  `evals/generation-specialist/scenarios-iq-film.md` and
  `rubric-iq-film.md`.
