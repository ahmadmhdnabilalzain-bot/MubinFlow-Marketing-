ROLE: WORKER

# w-no-reskin: no reference site re-skinned (LEDGER 4mt)

## Goal
The floor and reference sites (LEDGER 4mg, 4mh, 4mj) teach principles;
they are never a template. Make the code send back any concept picture
or built page that is a reference site re-skinned: its layout, section
order or composition kept, with colours, logo and words swapped.

## Done when
1. **Judge question.** The floor gate's judge (packages/marketing/src/
   marketing/services/floor-judge.ts, tools/floor-gate.mjs) also
   answers, per floor capture shown, whether ours re-skins it (same
   structure and composition, surface swapped), with a short reason.
   Any "yes" makes the verdict "back" whatever the quality scores, and
   the reason is written into the verdict for the makers. The judge's
   answer shape is validated; a missing answer is a slip (repair turn,
   failure budget as elsewhere, LEDGER 4mq).
2. **Layout fingerprint (free, no model).** For a page: from the
   capture of ours and of each floor site (tools/capture.mjs output,
   desktop and phone), compute a fingerprint: the ordered list of
   top-level sections with their kind (hero, grid, split, list, form,
   footer...), relative heights and the block layout inside each
   (column counts, image/text placement). Similarity 0..1 between two
   fingerprints. Calibrate the threshold on the floor sites
   themselves: the largest similarity between any two different floor
   sites (they are all original), plus a margin; file the calibration
   numbers and the threshold in org/ (a JSON with the date and the
   site count). Ours at or above the threshold against any floor site
   goes back, naming the site and the sections that match. For a
   concept picture, use the judge question only.
3. Both checks run inside the floor gate step of the flow
   (`visual-flow.mjs floor`), before any paid judge call for the
   fingerprint; a fingerprint "back" saves the paid call.
4. The makers' prompts (council drafts, concept and build prompts
   that load the floor) say plainly: learn the principles, never
   reproduce a reference's layout; grep for where the floor sites are
   handed to makers and add it there once, from one constant.
5. Tests that fail when either check is removed: a planted re-skin
   (a floor capture with colours and text swapped) is sent back by
   the fingerprint; an original layout passes; a judge answer with a
   re-skin "yes" makes the verdict back; a missing re-skin answer is
   a slip. Map them in org/ledger-map/4mt-no-reskin.json (follow the
   shape of the other files there).
6. Live scenario (LEDGER 4kg), free: capture the 47 floor sites
   needed for calibration with tools/capture.mjs (captures stay in a
   temp folder, never committed), run the calibration, then run the
   fingerprint against (a) our current site-v2 page served locally
   and (b) a planted re-skin of one floor site. File the outputs
   (numbers only, no pictures) in lab/w-no-reskin/.

## Out of scope
- Any paid call. Do not open any relay; the judge part is proven
  with scripted answers in tests. The lead runs the paid judge later.
- skills/web-developer/library/floor/guidelines.* (being written by a
  live run) and packages/marketing/src/marketing/services/
  floor-guide-*.ts (another unit).

## Decisions made
- Two checks, because a judge alone can be talked round and a
  fingerprint alone misses a copied composition in a picture.
- Threshold from the floor sites' own spread, so it is measured, not
  guessed.
- Pictures of other sites are never committed (4mg).

## Checks
`node --test tools/*.test.mjs`, packages/marketing `npx vitest run`
and `NODE_OPTIONS=--max-old-space-size=6144 npx tsc --noEmit -p .`,
`npm run -s gen:check`, `node tools/check-lines.mjs`, and after any
flow change `node tools/flow-map.mjs` then `node tools/flow-map-html.mjs`.
Lines at most 80 characters, functions under about 30 lines, files
under about 300. British spelling. UAE only. No site names or
pictures in committed files beyond the ids already in the floor.

## Time limit, branch, report
Three hours. Branch `claude/w-no-reskin`; push only there, open no
pull request. Report to the lead: files changed, tests, check counts,
the calibration numbers and threshold, and the live run's numbers.

## Added by the lead (LEDGER 4mw)
The pass rule of the floor gate becomes "noticeably above the floor".
Today `marketingFloorCompare` (packages/contract/src/
marketing-floor-verdict.ts) passes ours when it is not below the
lowest floor site per point and not below their median overall.
Change it to:
- per point (of the ten), ours at least the HIGHEST floor score shown;
- three summary scores, each 0 to 10: aesthetics = mean of type,
  colour, layout, imagery, motion; usability = mean of navigation,
  interaction, content clarity, speed, phone (use the criterion ids
  in MARKETING_FLOOR_CRITERIA; map them, and for a still picture use
  only the points it keeps); originality = a new score the judge
  gives each candidate, blind, in the same answer (how far the design
  goes beyond what is common in the sector, never a copy);
- ours at least the best floor site's summary plus a margin on each
  of the three; the margin is 1.0, held in one constant in org/
  (a JSON file) with LEDGER 4mw.
Every fall names the point, ours and the best floor score, so the
maker knows what to raise. The makers' prompt constant (done-when
item 4) also says: treat the references as the minimum; study their
layout, visual hierarchy and polish as the baseline; make a design
that noticeably exceeds them in aesthetics, usability and
originality. Tests: equal to the best floor fails; one point above
on all three and not below on any point passes; a missing
originality score is a slip. Map them in
org/ledger-map/4mw-above-floor.json. Contract tests in
packages/contract (`npx vitest run`, tsc) must pass. Time limit now
four hours.
