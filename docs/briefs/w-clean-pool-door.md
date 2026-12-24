# Brief: the website agents read the clean pool, and nothing beside it

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner, 24 December (LEDGER 5cn): "we will create another knowledge pool
that's clean, totally clean ... it should be organized in a way that the
agent will access it, understand what is it, check the visuals, understand
the standard that is there, the speed of motion, the effects, what
happened, and then we will have that reference for website plus the
blacklist." Before: agents had a large pool and did not use it. So a page
that exists is worth nothing until a seat is proved to have read it, seen
its pictures and worked by it.

## What stands already

- `clean-pool/websites/standard/rules.md` (R1 to R31), `blacklist.md` (B1 to
  B55).
- `cases/<site>.md`, 54 when the lanes are joined, nine parts each;
  `sheets/<site>.json`; `pictures.json`; the pictures themselves in our
  private store, fetched by `tools/clean-pool-pictures.mjs fetch <site>`.
  Six branches `claude/w-clean-pool-a` to `-f` hold the cases now; build on
  Igloo and any two of them, never copy cases into your branch.
- `finder.md` and `standard.md` are written by another worker now: the
  finder names cases by business, by need and by movement; the standard
  gives the ranges over all cases. Agree nothing with that worker: read
  whatever stands in `clean-pool/websites/*.md`, and fail loudly if a file
  this brief names is missing at the final run.

## Decided

1. SEATS AND STEPS: every step of a website order where the look, layout,
   movement, 3D or build of a page is thought out, made or judged: creative
   direction, concepts, design, picture and film planning for the page,
   3D, page build, visual review. For those steps the knowledge comes from
   `clean-pool/websites/` ONLY. Words, search work, law, payment, hand-over
   and every other service stay on the old pool until their turn comes.
   What a step must hand over (contracts, artifact shapes, tools) is not
   knowledge: it stays as it is.
2. WHAT A SEAT IS GIVEN, always: `rules.md` and `blacklist.md` whole,
   `standard.md` whole, `finder.md` whole. Then three to five cases, chosen
   by the seat from the finder with a reason for each, read whole, WITH
   their sheets as pictures (first the visit and motion sheets; the phone
   sheet when the phone page is worked on). One of them from another trade
   than the client's.
3. PROOF IN THE WORK: the step's record keeps which cases were opened, why,
   and what was taken from each (site, part, what for). A made step without
   it is refused by code: no opened case, a named case that was not opened,
   or a "taken" line that names no part, stops the step. The reviewer gets
   the same cases and sheets, and holds the work against the blacklist by
   number and against the cases by picture.
4. THE DOOR IS SHUT IN CODE: for those steps a search or read that returns
   an old-pool page is refused with a plain reason. One place, one list of
   steps; no second way round it. Look for every road: search, exact rows,
   linked pages, the pack pasted into a prompt, step sections, agent files
   that carry old rules inside them. Where an agent file itself holds old
   website guidance, do not rewrite it: leave its working instructions, cut
   the guidance out of what the step sends, and list it for the lead.
5. NOTHING IS GENERATED: no picture, film, 3D or sound, by anybody.
6. Reuse what is there (`tools/lib/pool-retrieve.mjs`, the runner's
   knowledge door, the step tools). No new framework, no new package.

## Steps

1. Map first, and push the map: `docs/verification/clean-pool/door-map.md`.
   For each website step: seat, where its knowledge comes from today with
   file and line, tokens it receives, and whether it falls under 1. Send the
   lead a line with the count; go on without waiting.
2. Failing tests, then the door, then the pictures into the call, then the
   record and its refusal.
3. Planted cases, each must be stopped: a step that asks for an old page;
   a record without a case; a case named but never opened; a missing sheet;
   a broken line of the blacklist in a finished concept given to the
   reviewer.
4. ONE LIVE PROOF, on Claude only (`claude-sonnet-5-6`, or the model the
   seat is set to in `org/runtime.json`), on an invented UAE business that
   is in none of our examples: creative direction, then one page plan, then
   the review of it. At most 8 calls; estimate first, count after, in
   `spend/`. File the whole output in `docs/verification/clean-pool/live/`,
   and beside it, for each case it opened, whether what it took from it is
   true to that case and its pictures. Wait for the lead's word before this
   run: finder and standard must stand.

## Scope

In: the runner's and the tools' knowledge door for the steps above, their
tests, the map. Out: the old pool's pages, the clean pool's pages, other
services, the owner's own site, `org/judging-hold.json`, `HANDOVER.md`,
`LEDGER.md`. Several website branches wait to be joined
(`w-strategy-first`, `w-page-code`, `w-code-backgrounds`): keep the cut
small and in one place, so that they still join.

## Checks

Your own tests, the tests of each file you change, `node
tools/check-lines.mjs`, the typecheck of each package you touch. NOT the
whole suite. Lines at most 80, files about 300, functions about 30.
British spelling. No client names, figures or secrets.

## Branch and report

`claude/w-clean-pool-door`; push only there, often, no pull request. Report
to the lead (session_013JoX2gufpA9B8Vif9hnGGA) in ten lines: hash, steps
moved, roads closed, planted cases, what is left. No answer from the lead
means: go on.
