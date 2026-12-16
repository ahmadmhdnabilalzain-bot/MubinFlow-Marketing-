ROLE: WORKER

# Brief: measured motion checks and a 36-frame sheet

Branch `claude/w-motion-checks`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

An agent cannot watch a render, so it needs numbers for the faults a
viewer sees in motion. Idea source:
https://github.com/Leonxlnx/cinetic (MIT). Done when:

1. `packages/video-tools/src/motion-checks.ts` measures a rendered
   file and reports, with times and frame numbers:
   - **pops**: a sudden jump in a moving element (reuse
     `packages/studio/src/scenes/jumps.ts` logic by import or by
     calling it, do not copy it);
   - **dead stops**: motion that ends at full speed with no ease
     (the frame-to-frame difference falls from high to near zero in
     one or two frames);
   - **stepping**: motion that moves in held steps (repeated
     identical frames inside a move, or an effective rate well under
     the file's frame rate);
   each with a threshold that is a named constant, and a verdict
   pass, fail or `held for machine check` where the measure cannot
   decide.
2. `packages/video-tools/src/contact-sheet.ts` writes one PNG of 36
   evenly spaced frames (6 by 6, time under each) plus, for each
   cut found, a join strip of the two frames before and after it.
3. Tests in `packages/video-tools/tests/` build clips with FFmpeg
   `lavfi` that have a known pop, a known dead stop, known stepping
   and a clean eased move, and assert each is found and the clean
   one passes. The sheet test checks size and frame count.
4. `skills/motion-design/measuring-a-render.md` and
   `skills/motion-design/scoring-sheet.md` gain the three measures,
   their thresholds and how to read the sheet, in the pack's style,
   and `skills/motion-design/catalogue/video-tools` (if it lists
   functions) names the two new tools.

## Scope

In: the files named above, new test files, `packages/video-tools`
`src/index.ts` exports, one new eval file under `evals/`. Out:
`skills/motion-design/SKILL.md` (another worker owns it), all of
`packages/studio`, `packages/edit`, every other file.

## Checks to run

`pnpm --filter` the video-tools package `test` and `typecheck`,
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
