ROLE: WORKER

# W-LIBRARY-PARITY: our design library equals or beats the leader's

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
lane is in the message that started you. Do the work yourself, start no
sub-sessions, skip any plugin set-up prompt. Never read `HANDOVER.md`
or `LEDGER.md`.

## Goal

The owner (rule 4yk): "we have to build a very strong library earlier
that is equal or better to them", said of HorizonX's library; and "all
our designs are having 3D animation and motion graphics and advanced
design techniques". Today the count is:

| kind | theirs | ours | where ours lives |
|---|---|---|---|
| shader | 475 | 251 | `packages/shader-library/src/looks` |
| section | 74 | 16 | `tools/lib/site-build/blocks` |
| component | 141 | 106 | `tools/lib/web-runtime`, the web blocks |
| template | 163 | 0 | none yet (`packages/page-templates` has some) |

`tools/lib/library-parity.mjs` counts both sides. What they hold is in
`org/horizonx-catalogue/*.json`: read the rows of your kind to see the
range of uses they cover. Look, never copy: no code, picture, name or
layout of theirs enters our work. No picture of theirs is committed.

## What counts as one design

- A person sees at a glance that it is a different design: another
  idea, structure or movement. A recolour, a resize or a changed number
  is not a design. A worker who runs out of honest ideas stops there
  and reports the true count. A padded count is a failed unit.
- It would hold beside the best international work: depth, light, 3D
  or motion with a reason, strong type, no stock look. The banned
  patterns in `docs/standards/ui-bans.md` hold for every one, and the
  checks that enforce them run on every one before you count it.
- It works in English and Arabic (mirrored, Arabic type untouched by
  letter spacing), at 1440, 768 and 390 wide, with a still state for
  reduced motion and low power, a keyboard path, and a pause for motion
  over five seconds.
- An agent building a client's website can place it: it is in the list
  the agents choose from, with when to use it, when not, and its props
  written in full. Never shorten what an agent reads to fit a size.
- Sample words read as samples; no made-up client, quote, rating or
  result. No AI wording, no compliance claim, UAE only.

## Lanes

- `shader-a`, `shader-b`: 112 new looks each. New techniques first
  (a), new uses of light, glass, fabric, water and particles first (b).
  Put techniques in new engine files named after your lane; add rows to
  the end of `looks.json`.
- `section-a`, `section-b`: 29 new section designs each. (a) openings,
  product stories, features, comparisons, 3D object scenes, pinned
  scroll stories, galleries. (b) prices, proof, teams, steps, numbers,
  places and opening hours, questions, enquiry, closings, footers. Each
  its own file and stylesheet, through the same `schema`, `read`,
  `html` shape as the others; facts only from the order's file.
- `component`: 35 new web blocks. Another worker (site-a) is at work in
  the same registry on earlier blocks: only add, at the end.
- `template-a`, `template-b`: 82 whole page designs each, by trade.
  They are starting points our agents choose from and change, never
  sold and never shown to a client as a template. Lane a first makes
  the form both share, in its first 30 minutes, and pushes it:
  `tools/lib/site-build/templates/`, one file a design: trade, purpose,
  the plan of sections, the direction (type, colour, light, 3D scene,
  movement), why it suits that trade in the UAE, when not to use it. It
  renders through the real site builder, and `ourCounts` counts only
  what renders and passes. Lane b meanwhile reads the catalogue and
  drafts its designs, then merges lane a's branch. Trades come from
  `packages/field-library`: (a) the first half of its list, (b) the
  second. Two designs for one trade differ in idea, not in colour.

## Rules that hold

- No paid model call, picture or judge. You make the designs yourself.
- Nothing goes live and nobody is contacted.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling. The repository is public: no client name, contact
  detail or secret, and no list of weaknesses in a pushed file.
- Never skip, loosen or delete a test. Never delete a folder.
- Stay in your kind's folder. Do not edit `LEDGER.md`, `HANDOVER.md`,
  `org/ledger-debt.json` or `org/ledger-map/`. Raise your kind's count
  in `org/library-parity.json` as the check asks.

## Checks and proof

Render every design in the installed Chromium and look at each picture
yourself, in both languages and at the three sizes; mend or drop what
is not good enough. Tests: each design renders, is not blank, moves,
stands still on request, and passes the bans; one planted fault for
each check you add. `tsc --noEmit` and all tests of the packages you
touched, `node --test tools/library-parity.test.mjs`, `npm run gen`
then `npm run gen:check`, `npm run -s arabic`, `node
tools/check-lines.mjs`. File contact sheets of ours, small, in
`lab/w-library-parity/<lane>/`.

## Report

Branch `claude/w-library-<lane>`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request.
Commit and push every ten designs, so the lead can review as you go.
Time limit three hours. Your last message: the honest count, what each
group of designs is, what you dropped and why, tests, what is left.
