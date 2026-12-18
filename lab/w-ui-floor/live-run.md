# Live run: the component library beside the references (LEDGER 4kg)

Date 18 Dec 2026 (captures and first judgements 17 to 18 Dec). Real tools,
real judge seat (creative director, claude-opus-5-5 from `org/runtime.json`),
through `tools/lib/claude-ask.mjs` and the usage gateway. Claude judging is
uncapped (LEDGER 4nd, 4of); spend is metered and reported.

## The case

`packages/ui-library`, 48 components, shown as eight gallery pages (the
families in `src/families.ts`), each page at 1440 wide in English light,
English dark, Arabic (modern standard, right to left) light and Arabic
dark, and at 390 wide in English light, cut into screens at component
starts. Judged beside every reference of the new `ui-component` kind that
has pictures: shadcn/ui, Radix Themes, Aceternity UI, Magic UI, Untitled
UI, HeroUI. Tailwind UI is behind a sign-in on every page it sent us to:
the capture refused it ("walled behind a sign-in") and it was not got
round, so it is "not seen" and (as the contract says) blocks a pass until
the lead lists it unreachable.

## Commands

    # references (once)
    node --import tsx lab/w-ui-floor/capture-refs.mjs lab/w-ui-floor/rivals
    node lab/w-ui-floor/register-evidence.mjs        # webp, sha256, rows
    node tools/references.mjs push lab/w-ui-floor/rivals.sha256
    node tools/references.mjs pull lab/w-ui-floor/rivals.sha256  # verified

    # ours, one round
    (cd packages/ui-library && npx tsx scripts/shoot-family.ts r7)
    node lab/w-ui-floor/judge-round.mjs r7 3         # floor-all, 3 runs

`judge-round.mjs` calls, per family:

    MF_JOBS_ROOT=lab/w-ui-floor/jobs node --import tsx tools/floor-all.mjs \
      --kind ui-component --job INT-w-ui-floor --subject <family>-r7 \
      --runs 3 --ours <the screens> --out lab/w-ui-floor/judged/r7/<family>.json

## Result (round r7, the fifth judged round; median of three runs)

No family reaches the floor. Each is within one point of the best
reference on type, layout, colour and texture and below it on clarity,
imagery and originality. The per-family table is in
`final-scores-r7.md`; the verdicts, each run and the judge's raw answers
are in `judged/r7/`; the pictures judged are in `judged/r7-pictures/`
(webp of the png the verdict names).

| family | type | colour | layout | imagery | clarity | icons | texture | originality |
|---|---|---|---|---|---|---|---|---|
| actions-inputs | 6/8 | 6/7 | 6/8 | 4/8 | 7/9 | 6/7 | 6/6 | 4/7 |
| navigation | 6/8 | 6/7 | 5/8 | 5/8 | 6/9 | 5/8 | 6/7 | 5/7 |
| cards-lists | 7/8 | 6/7 | 7/8 | 4/8 | 6/9 | 6/7 | 6/7 | 4/6 |
| proof | 7/8 | 7/7 | 7/8 | 5/8 | 6/8 | 6/7 | 6/6 | 5/7 |
| overlays | 7/8 | 7/7 | 6/9 | 6/8 | 6/9 | 5/7 | 7/7 | 6/7 |
| data-display | 7/8 | 7/7 | 7/8 | 5/8 | 6/8 | 6/8 | 6/6 | 5/7 |
| pricing | 7/8 | 7/7 | 6/8 | 5/8 | 6/9 | 6/8 | 6/7 | 4/7 |
| hero | 7/8 | 6/7 | 7/8 | 4/8 | 7/9 | 4/7 | 6/7 | 5/7 |

(ours / best reference). At or above the best reference: colour on
proof, overlays, data-display and pricing; texture on actions-inputs,
proof, overlays and data-display.

Rounds judged, all eight families: r3 (one run), r4 (one), r5 (one),
r6 (three, median), r7 (three, median); r2 judged pricing alone to prove
the path. Tables: `judged/r3-table.txt` .. `judged/r7-table.txt`. The r6
table was made again from its saved runs after the median rule changed
(a score most runs left null stays null); `judged/r6-table.txt` is that.
Untitled UI gained a third page between r6 and r7.

## Spend

USD 99.37 over 146 metered judge calls (every call is a line in
`jobs/internal/INT-w-ui-floor/usage.jsonl`). Round r7 alone: USD 32.22.
No money cap applied (4nd, 4of).

## What the run showed

- The mean overall score of the eight families went 4.7 (r3), 5.7 (r4),
  6.0 (r5), 5.9 (r6), 6.0 (r7). The jump came from the first two rounds
  (the restyle, the showcase page, pictures with depth); from r5 on the
  rounds sit within the judge's own noise, so the remaining gaps are
  named in `plan.md` and in the report, with the next change for each.
- Imagery is a point every kind is judged on; a component page has
  little picture in it, so it stays the widest gap. The gallery page now
  carries a cover and every card, hero and avatar uses a picture.
- Judge noise is about one point a call: the median of three runs is
  kept, and a score the runs mostly left null (a menu that is not drawn)
  is null, not the one run that scored it low.

## After round 7: built, not judged (4oj)

By the owner's decision (4om) no further judge call was made, picture-fit
included. Built and tested without a judge: the Tailwind UI pages on the
refused list (4od), the brand Latin face (Montserrat Variable, OFL) and
Plex Arabic in the gallery, a code and usage panel under each part, three
new components (dropdown menu, search field, command palette; the library
is now 51), a duotone icon set, a diamond-lattice signature on picture,
hero and call to action. Generated pictures through app-art and the
picture-fit check: not done, not judged (4oj). Rows and verdicts that need a
judge for these changes: not judged (4oj); the last judged round is r7.
