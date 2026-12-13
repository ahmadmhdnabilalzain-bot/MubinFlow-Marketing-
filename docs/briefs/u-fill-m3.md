ROLE: WORKER

# Brief: fill the craft gaps of the design, social, web and CRO agents
# (units F1 to F5; 4gt, 4gw, 4gx)

Your kickoff message names your unit. Lead:
`session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-fill-<f1..f5>`
from `origin/claude/adoring-franklin-htqrwx`. Push only there, at
least every 30 minutes. Open no pull request. Time limit 210
minutes; check `date -u`. Progress lines to the lead at 90 and 180
minutes, report at the end, all with `send_message`.

## Why

Read `LEDGER.md` 4gs, 4gt, 4gw and 4gx. The craft maps in
`docs/assessment/craft-map/` list, for each agent, every topic the
best practitioner holds and mark it held, thin or missing. Your unit
brings its thin and missing topics to the level where no human does
the job better. The ranked units are in `m3-summary.md`; each agent's
map ends with "Ranked units", which names the topics.

## Units

- F1: summary unit 1 (graphic-designer units 1 and 2) plus unit 14
  (design tools without Adobe: Inkscape, Krita, GIMP, Scribus,
  FontForge, Figma's free tier, Canva). Pack `skills/graphic-designer/`.
- F2: summary unit 2 (business-kit-designer units 1 and 2). Pack
  `skills/business-kit-designer/`.
- F3: summary unit 3 (social-media-manager units 1 and 3). Pack
  `skills/social-media-manager/`.
- F4: summary unit 4 (web-developer units 4 and 5). Pack
  `skills/web-developer/`. Units W1 to W6 run beside you (3D, motion,
  award sites, performance, `skills/design-foundations/`, the motion
  catalogue): do not write their topics; link to them by name.
- F5: summary unit 5 (cro-specialist units 1, 2 and 4). Pack
  `skills/cro-specialist/`. Its tool playbooks (Clarity, GrowthBook,
  test platform statistics) are already there: extend, do not repeat.

## Done when

1. Every topic of your unit has a file, or a section of one, at the
   4gt bar: what a top practitioner knows, with numbers where they
   exist, each method as rule, starting point, when to depart, trap,
   and a "Choosing" part (4gx): which kind of brief each option
   fits, which it does not, and why. Sources are the profession's
   own (manuals, vendor documentation, standards, the best
   practitioners' published methods), read today and added to the
   pack's `sources.md` with a fresh id range (F1 S5100+, F2 S5200+,
   F3 S5300+, F4 S5400+, F5 S5500+).
2. Where a method can be run here (code, a free tool you install, a
   command), you ran it and say so in the file. Paid tools are named
   and marked "needs the owner"; nothing is bought.
3. At least one playbook per area, brief to hand-in, with a quality
   gate, and worked examples for invented UAE businesses.
4. One script with a `.test.mjs` (two cases each, one an edge) that
   checks something a senior would check in your area.
5. At least 30 questions with keys in `evals/<agent>/<unit>-
   questions.md` (split at 300 lines), a third at expert depth and at
   least 6 selection questions (given a brief, which approach, why
   not the others). Technical questions only (4gs).
6. Put your files in `library/<unit>/` with an `index.md` linking
   them all (the validator accepts files under a library group with
   an index). Add ONE one-line item at the end of the Router in the
   pack's SKILL.md. If SKILL.md is at 250 lines, join two existing
   Router items about the same subject into one line; never drop a
   link. Link only to packs the pack already links to.
7. `tools/landed-<unit>.test.mjs` proves 1 to 6.
8. In the craft map of your agent, mark each topic you filled as
   held with its file (only the lines of your topics).

Rules: anything from skills or plugins in your session goes into the
pack with its source and licence; no pack depends on them (4gw). UAE
only; no client names; no claim of compliance or certification;
British spelling; lines at most 80 characters; files under about 300
lines; do not run `npm run gen`.

## Scope

In: new files in your pack, its `sources.md`, the one Router item,
your evals, script and test, landed test, your lines in your agent's
craft map. Out: everything else (name what you think wrong in your
report).

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
`node tools/check-org.mjs`, `node --test tools/*.test.mjs`,
`node --test skills/*/scripts/*.test.mjs`.

## Report

Branch and tip; files added; topics filled per the map; what was run;
what could not be read or run and why; each check's last line; what
the brief got wrong.
