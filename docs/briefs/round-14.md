ROLE: WORKER

# Brief: round 14 (close the scored gaps, adopt the repo lessons)

Owner direction (`LEDGER.md` 4dm, 4db, 4dc, 4do, 4dp): Higgsfield
mastery to 10 of 10, measured. Round 13 scored the blind answers in
`docs/assessment/higgsfield/scores-*.md` and named the points the
packs did not carry. Round 12 studied the owner's repositories in
`docs/benchmarks/repos/` (verdicts in `summary-rp*.md`). Round 14
puts both into the packs and fixes the code follow-ups.

## Rules for every unit

- Read the scores and summaries named in your unit first. Facts you
  add carry a source and a date, or a `[judgment]` tag. A repo claim
  that no maker page confirms stays "not found" or "to test"; never
  write it as fact.
- Copy no prompt, text or code from any repository: ideas only, in
  our own words. Never GPL or AGPL code.
- Ledger rules win over any repo or older pack line: no draft, Flash,
  Lite, Mini or 480p pass on client work (4db); no 4K unless the
  client asks in writing (4dc); Topaz is dropped (4do).
- Touch only the files your unit names. If a fix belongs in a file
  outside your list, name it in your report; do not edit it.
- Lines at most 80 characters, files about 300 lines (split into a
  new file and link it from the pack's `SKILL.md` router if needed).
  British spelling. No claim of compliance or certification.
- Checks: `node tools/check-lines.mjs`; for pack or eval files
  `pnpm install --frozen-lockfile`, then
  `node tools/validate-pack.mjs --all` and `npm run -s gen:check`;
  for code, the package's `npm run -s typecheck` (it includes the
  tests' tsconfig) and `npx vitest run`.
- Time limit 90 minutes. Branch `claude/r14-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## Units

- **RB1 rubrics follow the ledger.** Files: every file in
  `evals/generation-specialist/` named `rubric*.md`, and
  `evals/higgsfield/rubric-4k.md`, and
  `skills/media-generation/transformations.md`. Remove Topaz as a
  route or senior tell (rubric-hf line 72, rubric-bt lines 92-93,
  transformations line 115); name ByteDance upscale on Higgsfield or
  the fal.ai upscale routes instead. Remove every "480p draft" or
  "draft then finish" tell (HF2, HF12, PM8 and any other) and put
  the 4db tell in its place: choose by stills and shot list, render
  once. Make the 4K-1 line reward the lowest tier that reaches the
  delivery size. Sources: `scores-hf.md`, `scores-hs-method.md`,
  `scores-bar-media-4k.md`.
- **FX1 Higgsfield pack gaps.** Files: `skills/higgsfield/` only.
  From `scores-hf.md`: correct print arithmetic (pixels over inches
  gives ppi; A3 is 11.7 x 16.5 in; show the worked line); state the
  reference-image caps per tool from the dated pages (the 50 and 20
  caps the score names; read `docs/benchmarks/higgsfield/`); remove
  any invented character-per-shot limit; settle the Soul ID photo
  count from one dated source and say which; name the turnaround
  model. Each with source and date.
- **FX2 generation playbooks.** Files: these five in
  `skills/generation-specialist/playbooks/`: `choose-the-model.md`,
  `mascot-held-across-clips.md`, `speech-to-camera.md`,
  `ai-characters-across-shots.md`, `settings-and-cost.md`; and
  `skills/generation-specialist/frameworks/`
  `higgsfield-recipe-tools-edit.md`. From `scores-bar-media-4k.md`:
  a reference-mode lane when every pixel must hold, accept rows with
  frame 0 and the last frame; ask whether 4K serves the piece, pick
  the lowest tier that reaches the size, date the estimate; keep
  the character descriptor whole (never shortened), a stress test
  (angles, shot sizes, light, a two-shot) and a sign-off; speech to
  camera: no room sound named with the speech, the lip-sync length
  band, locked camera, one speaker. From `scores-hs-method.md`:
  settle "open each shot on the last pose" against "regenerate from
  the anchor" in one rule with the reason.
- **FX3 method gaps.** Files: `skills/generation-specialist/`
  `frameworks/prompt-method.md`, `prompt-method-2.md`,
  `film-prompt-anatomy.md`, `picture-prompt-anatomy.md`. From
  `scores-hs-method.md`: the plan block carries the ratio as a
  setting, the prompt never does (one rule); the PM3 texture or
  hand-off beat; name the Arabic dialect in every speech line; the
  HS6 points (physics suited to scale, endorsement). From RP1, RP4:
  lines checkable on the output, three physical facts a shot, a
  banned-filler list, a sequence check for multi-clip pieces, a peak
  and final-image pair. Mark "state identity words once per clip"
  against our "repeat per shot" as to test, with no change of rule.
- **AD1 picture lessons from the repos.** Files: new
  `skills/generation-specialist/frameworks/picture-lessons.md`, one
  link line to it in `skills/generation-specialist/SKILL.md` placed
  directly under the line that links `picture-prompt-anatomy.md`.
  From RP3, RP4: a campaign style lock for still sets (ten fields),
  approve the still before paying for motion, no automatic retry of
  a paid call and no silent model switch, text contracts (quoted
  strings, exact words, set type outside the model as fall-back), a
  phase-grid sheet for a mascot loop, the one-page brief with a
  "must be true" line and a numbered review list.
- **AD2 film lessons from the repos.** Files: new
  `skills/generation-specialist/frameworks/film-lessons.md`, one link
  line in `skills/generation-specialist/SKILL.md` placed directly
  under the line that links `film-prompt-anatomy.md`. From RP2, RP5,
  RP6 and RP1: the stand-in object for camera rehearsal, an
  exact-words dialogue block, a banned-wording list, recipe scoring
  by re-run and a 0/1/2 clip grid, record how each maker fact was
  checked, edit-decision ideas from the montage tools. Record the
  claim "Seedance ignores seconds written in text" and the "beats
  land two seconds late" run as to test, next to our beats timing,
  with no change of rule.
- **CL1 prompt dialect follow-ups.** Files:
  `packages/media-gen/src/prompt-dialect-kling.ts`,
  `prompt-dialect-minimax.ts`, `prompt-refs.ts` and their tests in
  `packages/media-gen/tests/`. Fix stale header comments to match
  what the code does now. Check the Kling shot head form against
  `skills/generation-specialist/frameworks/makers-video-kling-`
  `minimax.md` and make code and tests agree with it. MiniMax: if
  a first frame and subject references cannot be mixed per the
  maker file, make `prompt-refs` refuse the mix with a clear error
  and test it. Do not change other dialects.
- **TK3 TikTok Business sign-in.** Files: new
  `packages/connect-tiktok/src/signin-business.ts`, its test in
  `packages/connect-tiktok/tests/`, and one export line in
  `packages/connect-tiktok/src/index.ts`. Build the API for
  Business authorisation-code exchange (auth code to access token,
  with the advertiser ids and numeric scopes returned) from TikTok's
  own Business API pages, cited with the date in a header comment.
  No secret in code or tests: the app secret comes from the caller.
  Reuse the HTTP helper in `http.ts`; read `session.ts` for how
  numeric scopes are parsed and reuse it. Tests use a fake fetch.
- **FS1 film spec version.** Files:
  `packages/media-gen/src/prompt-types.ts`,
  `prompt-film-check.ts` and their tests. Add a required
  `version` field to `FilmSpec` (a literal, starting at 1), make
  the film check refuse an unknown version with a clear message,
  and update every test and caller in `packages/media-gen` that
  builds a `FilmSpec` (callers outside the two files may be edited
  only to add the field). Run the root `npm run typecheck` too.
