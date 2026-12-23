ROLE: WORKER

# W-BAR-GUIDES: the finished studies become what our agents must reach

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your lane
is in the message that started you. Do the work yourself, start no
sub-sessions, skip any plugin set-up prompt. Never read `HANDOVER.md` or
`LEDGER.md`.

## The rule (5af, 5ag, 5am)

The owner named, sector by sector, the least he expects of a client's
website (`org/sector-bar.json`), and "anything below these will never be
accepted". The studies of those sites are finished. A study wins over any
older line. Our agents must now have them, use them, and be judged by them.

## Where the finished studies are

`docs/briefs/attachments/study-sources.txt`: one line per study, its file
name and the branch that holds the final version (file
`skills/taste/library/websites/<name>.md`). Take it with
`git fetch origin <branch>` and `git checkout FETCH_HEAD -- <file>`. No
other version counts. Three things differ: `landonorris` (final line being
mended) and `umami-land` (being studied from films) will arrive on
`claude/w-study-close-r17`; `dior-rouge-dior` is on
`claude/w-study-close-r23`. Change no study's findings.

## Lanes guides-1, guides-2, guides-3

- guides-1: automotive, luxury, real estate, healthcare.
- guides-2: food, museums, climate, gaming.
- guides-3: finance, tech, energy (no guide exists yet), then
  `any-site.md` when the other two lanes have pushed.

Branch `claude/w-bar-guides-<n>`, from `claude/adoring-rubin-ijyjx6`. You
write only your own `skills/taste/library/sector-bars/<id>.md`. Earlier
drafts written before the studies were finished are on the
`claude/w-sector-bar-study-*` and `-check-*` branches: use the newest as a
start, and check every line of it against the finished studies.

How a guide is written, how high its points are set and how it is tested
before filing is in `docs/briefs/w-sector-bar.md`, from "one per sector" to
"Study only". All of it holds. Besides:

- Read every study of the sector whole. Each point names the sites it was
  seen on and carries the figure from the study. No point rests on
  something a study lists as unseen.
- Link each study as `../websites/<id>.md`: the code finds them so.
- End with "How to build it": for the sector's best moments, how it is most
  likely made (the study's recipe: engine, model, light, shader, camera,
  timing), and which of our guides teach it. Say where a recipe is our
  reading and not known.
- Say what a small UAE client can have at this level without a studio's
  budget: what is kept, what is made smaller, never what is dropped to a
  plain page. UAE only; no other country's law or market.
- `any-site.md`: what every one of these sites does whatever its sector.
- A plain page with one moving picture fails most points; the weakest
  reference passes nine in ten. Both answers go in your report.

## Lane join

Branch `claude/w-bar-join`, from `claude/adoring-rubin-ijyjx6`.

1. Merge `claude/w-sector-bar-wire` (it joins without conflict).
2. Bring in every finished study by the list. The code finds a study's
   recordings by a line `Store: kept <folder>`; 21 studies write it another
   way. Teach the reader the forms in use (`tools/lib/sector-bar-studies.mjs`,
   test first), do not rewrite the studies.
3. Set `studied` and `study` for each reference in `org/sector-bar.json`
   and correct its address where the study found the right one (Primland:
   https://explore.ownprimland.com). A site studied from public films only
   is marked so. Set a sector's `guide` only when the guide is there.
4. File them in the pool: `node tools/pool.mjs ingest <file> --service
   website --segment studies`; then `pool.mjs audit`.
5. A making seat receives the studies whole. Measure the size of that call
   for the largest sector and report it. Leave out only the housekeeping (the
   lists of opened sheets and visits), by a tested rule; never a finding.
6. Merge the three guides branches as they arrive.
7. Prove it: (a) the real call builder, one website order per sector: print
   that each seat gets its guide and studies; (b) one realistic UAE order run
   by the real agents through concept with the guides, and the same order
   without them, on the subscription and with no paid picture or film; keep
   both results and list, point by point, what the studies changed. Do not
   call either one good: the owner judges.
8. List, for the lead, every line in our older packs that a study
   contradicts: file and line, what it says, what the studies show, which
   sites. Change none of them yet.

## Checks

`npm run check`, `node --test` on what you touch, `node tools/check-lines.mjs`,
files under about 300 lines, `node tools/regen-text.mjs --check`. Loosen no
test. Study only: copy no code, picture, text or layout of any site.

## Finish

Push only to your branch, open no pull request. Guides: 90 minutes; join:
three hours, pushing each hour. Report to the lead's session
(session_013JoX2gufpA9B8Vif9hnGGA) with send_message: the commit, what each
guide's points are tested against, and what is left.
