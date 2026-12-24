ROLE: WORKER

# W-STUDY-INJECT: the website studies reach every agent that needs them

Read `docs/briefs/attachments/lean-rules.md`, then
`org/settled/README.md` (the lead's rulings, above all else). Do the
work yourself, start no sub-sessions, never read `HANDOVER.md` or
`LEDGER.md`.

## Why

The owner had 53 reference websites studied, each seen whole on film and
on screen. The studies are finished but still sit on their own branches,
so no agent reads them. His order (rules 5ah, 5am, 5bh): the studies go
into the pool; where a study and the pool disagree the study wins,
except over his own decisions; weaker lines are replaced, not kept
beside the better one; then websites are checked for conflicts again.

## Lane `collect`

1. Bring each final study to `skills/taste/library/websites/<site>.md`
   from the branch named in `docs/briefs/attachments/study-sources.txt`
   (landonorris and umami-land: `claude/w-study-close-r17`), by
   `git fetch --depth=1 origin <branch>` and `git checkout FETCH_HEAD --
   <file>`. Where a file of that name stands already, compare: the
   branch's version wins, a true line only the old one has is kept.
   53 sites must be there: count them against `org/sector-bar.json`.
2. Add them to the folder's `index.md`; fill `studied` and the address in
   `org/sector-bar.json`.
3. Join the wiring: merge `origin/claude/w-sector-bar-wire` by hand into
   today's code. It gives an order its sector, its guide and references,
   refuses a website call without them, and compares a finished site
   with its references. Bring it to today's rulings: one of live 3D,
   film or 3D made in advance (5bb); black is free; language is asked
   (5bf); our own order is judged by the owner, no model judge (4xl).
4. Tests of the wiring pass; a planted order without its sector's guide
   is refused; one real run shows the study text inside the call.

## Lanes `guides-1` to `guides-3` (start when `collect` is joined)

Sectors, in the order of `org/sector-bar.json`: 1 to 4, 5 to 8, 9 to 11.

1. Read whole every study of your sectors.
2. Write one guide a sector, `skills/website-guide/sectors/<id>.md`,
   under 300 lines: what a site of this sector must do to stand level
   with the best (first screen, depth and camera, light and material,
   motion with figures, scroll, menus, type, colour, sound, words,
   phone, what the visitor can do), how each is made with our tools, and
   how to know it is reached. Each point names the study it comes from.
   Say what to take and how to go further; never a layout to copy (4mt).
   Fill `guide` in `org/sector-bar.json`. No site is named to a client.
3. Hold each point against the pool's website lines (`skills/website-
   guide`, `web-developer`, `design-foundations`, `taste`, `motion`,
   `creative-director`, `docs/standards/ui-bans*.md`). Weaker or
   contrary line: replace it at its source, both lines in
   `docs/verification/study-inject/<lane>.md`. A point that meets one of
   the owner's decisions (`org/settled`, `skills/website-guide/
   owner-guide.md` and `-2.md`) gives way to it; note it in your report.

## Lane `again` (last): conflicts on websites, a second time

After the guides are joined: read whole all sector guides, both owner
guides, the website guide pack and `skills/web-developer`. List every
question two lines answer differently; settle each by the owner's word,
then the study, then the higher standard; mend every place; write
`docs/verification/study-inject/again.md` with the count found and
mended and what was read whole. A planted old line must be caught by a
test, one for each of the ten that matter most.

## Rules, checks, report

UAE only, British spelling, lines at most 80 characters, no weakness of
ours in a pushed file, no client named, no site visited. Never skip or
loosen a test. `node tools/check-lines.mjs`, `node tools/validate-
pack.mjs` for each pack touched, the tests you touched, and the same
tests on the base when one fails. Do not commit generated pool files.

Branch `claude/w-study-inject-<lane>` from `claude/adoring-rubin-ijyjx6`;
push only there, often, no pull request. Report by send_message to
session_013JoX2gufpA9B8Vif9hnGGA: what was read whole and what was not,
lines replaced (the ten that matter most, before and after), proof that
a real call carries the study, what is open.
