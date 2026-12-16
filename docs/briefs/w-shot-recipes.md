ROLE: WORKER

# Brief: a shot recipe library picked by job

Branch `claude/w-shot-recipes`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

The motion agent picks a tested recipe for a job (open a product,
reveal a price, show a list, close on the logo) instead of
improvising. Idea sources: https://github.com/Vincentwei1021/video-shotcraft
(Apache-2.0) and https://github.com/Leonxlnx/cinetic (MIT). Done
when:

1. A recipe set in `skills/motion-design/` (one new file or a small
   new folder, as the pack standard allows): at least 24 recipes,
   grouped by job (hook, product, proof, list, price or offer,
   transition, end card, Arabic type). Each gives: job, duration in
   frames at 30 fps, the moves in order with easing from
   `easing-and-springs.md`, the join rule in and out, the sound cue
   by name from the studio's sound kit, what it must not be used
   for, and its right-to-left variant (mirrored direction, Arabic
   type rules from `method-arabic-and-gulf.md`).
2. `skills/motion-design/SKILL.md` routes to it.
3. At least 8 of the recipes exist as working studio pieces: a new
   family `packages/studio/src/families/recipes/` registered in
   `packages/studio/src/families/index.ts`, built from the existing
   components and families (map them first), each rendering in
   English and Arabic. A test renders each and checks it with the
   studio's existing checks.
4. One new eval file under `evals/` asks the agent to pick a recipe
   for three jobs.

## Scope

In: the files named above, new tests in `packages/studio/tests/`,
`packages/studio/src/index.ts` only if an export is needed. Out:
`skills/motion-design/measuring-a-render.md`,
`skills/motion-design/scoring-sheet.md` (another worker owns them),
`packages/video-tools`, `packages/media-studio`, `packages/edit`,
`site-v3/`, every other file.

## Checks to run

`pnpm --filter @payroll/marketing-studio test` and `typecheck`,
`node tools/validate-pack.mjs skills/motion-design`,
`node tools/check-lines.mjs`, `npm run check`.

## Decisions made (all units)

- The idea comes from an open repository named below. You may read
  its README for the idea. Copy no code and no wording; write our
  own. Name it once as an idea source in the pack's `sources.md`.
- Extend what exists; do not duplicate it. Map the named existing
  files first and say in the report what you reused.
- One correct path: no silent fallback; refuse with a reason.
- GSAP is banned. UAE only: no other country's market or dialect.
  No compliance or certification claims. British spelling.
- Lines at most 80 characters, files under about 300 lines,
  functions under about 30. Packs follow
  `docs/standards/knowledge-pack.md`; evals go in new files only.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Report

Files changed, what you reused, test output summary, check results,
anything left open. Push to your branch only; open no pull request.
