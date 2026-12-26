ROLE: WORKER

# W-CLEAN-UP: what nothing uses is deleted (5dm, 5do)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 25 December 2026: "task 5 will be clean up. Just dont delete apps
screenshots you did already for my products and the 53 website study as
well. Anything else is fine to be removed", then: "can the clean up run in
parallel since you are already facing it so that on spot you delete stuff?"

Three tasks are being joined at this moment by others. You delete beside
them, on your own branch, and never touch a file they are changing. Your
branch, your area and your base commit are in the message that sent you.
Push there only, no pull request, every push with [skip ci].

## Never deleted

- The screenshots of the owner's two other products, in
  `docs/briefs/site-v3-client/screens/`: `insurance-brokers` (59 files) and
  `projects` (99). Those of `marketing` go, everywhere they lie.
- The study of the 53 websites: `org/sector-bar.json`,
  `skills/taste/library/sector-bars/`, `lab/sector-bar-*`,
  `docs/handover/2026-12-23-study.md`, and what they link to.
- Screenshots of those two wherever they lie, also the four in
  `jobs/mubinflow-ae-site/walk-in/screens/`: if the same picture is in the
  kept folder one copy is enough, else move it there. The rest of
  `jobs/mubinflow-ae-site/` and all of `lab/w-site-mubinflow/` go, by the
  owner's word ("Delete them too"), logs included.
- `LEDGER.md`, `HANDOVER.md`, `docs/history/`, `spend/`, licences and
  credits of third-party material that stays.
- Anything outside this repository, and git's own history.
- What the program, an agent, a pack, a tool, a check or a test reads.
  Used means used: a path built in code counts, a name match does not
  prove either way, so read the place.

## Goes by name, first (the owner, 25 December)

"you will delete them with their log cause it was a mess"; "also the
pictures they generated earlier for that decoration service and the tea they
need to be deleted with their log"; "all previous failing tests prior
starting the new 4 tasks we did need to be deleted".

- Every trial order in `jobs/`, with its pictures, runs, reports, usage and
  stored state. First check that what each `usage.jsonl` paid is in
  `spend/`; a sum that is not there is reported to the lead before its file
  goes.
- The furniture and interiors maker's prompt set and record, the tea-house
  pictures, posts, concepts and films, with their runs, verdicts and
  reports, wherever they lie. A tea picture that a test or the app reads is
  `later`. The Marketing app's own screenshots go with them.
- The lab runs of trials before 25 December.
- Walk-throughs of the old way in `tests/journeys/` that fail or are parked:
  listed by name with the reason, deleted after the join, never before.
  An automatic check of a living part is not one of them.

## How

1. First commit, one worker only (the message says who):
   `tools/kept-by-owner.test.mjs` with its list in `org/`: fails when a kept
   screenshot, a study file or a listed folder goes missing or empty. Plant
   a deletion, see it red.
2. For each folder of your area list in the scratchpad: size, files, who
   reads it (search the whole tree for its path, its folder name and the
   way code builds it). Then one of:
   - `delete`: nobody reads it;
   - `mend`: only a document links to it, and no open branch
     `origin/claude/w-*` of the three tasks changes that document since
     839795da13: delete and take the link out in the same commit;
   - `later`: read by a file the three tasks change, or by a test or tool
     that itself goes after the join. Do not touch, list it.
   Doubt is `later`, never `delete`.
3. One commit a folder or family, so each can be taken back alone.
4. After each family run what can notice: `npm run validate`, the tests that
   name `lab/`, `jobs/` or `docs/` paths, `node tools/check-lines.mjs`,
   the knowledge map, the two whole typechecks at the end. Compare with the
   base: no new red. A test is never deleted, skipped or loosened to pass;
   a test that only holds a deleted thing is `later`.

## The proof

The owner: "you have to prove to me after the clean up that none of what i
asked for is still in code".

`tools/gone-by-owner.test.mjs` with its list in `org/`, made with the first
deletion and grown with each: for each named thing its folders, its words
and the content hash of every deleted picture, film and log. It searches
every tracked file: a path, a word, or the same content under another name
turns it red. Take the hashes BEFORE deleting. Plant one of each kind, see
it red. A word that must stay somewhere (the ledger, the chat record, spend)
is listed with its file and reason, never by a wide pattern. A run on the
base prints the count of each thing before; on the head all are 0.
Someone who did not delete reads the whole tree again at the end, pictures
opened and looked at, not only searched.

## Report, at most 20 lines

Hash; files and bytes before and after of your area; what went, by family;
what stays and why; the `later` list as a file in the scratchpad quoted by
size; checks run, with red names on base and on head.
