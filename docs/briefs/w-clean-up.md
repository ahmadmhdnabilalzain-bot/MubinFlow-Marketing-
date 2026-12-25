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

- The screenshots of the owner's products:
  `docs/briefs/site-v3-client/screens/` (186 files).
- The study of the 53 websites: `org/sector-bar.json`,
  `skills/taste/library/sector-bars/`, `lab/sector-bar-*`,
  `docs/handover/2026-12-23-study.md`, and what they link to.
- Product screenshots wherever they lie, also the six in
  `jobs/mubinflow-ae-site/walk-in/screens/`: if the same picture is in the
  kept folder one copy is enough, else move it there. The rest of
  `jobs/mubinflow-ae-site/` and all of `lab/w-site-mubinflow/` go, by the
  owner's word ("Delete them too"); their `usage.jsonl` files are cost
  records and stay, moved under `spend/` if nothing else is left beside
  them.
- `LEDGER.md`, `HANDOVER.md`, `docs/history/`, `spend/`, `usage` and cost
  records, licences and credits of third-party material.
- Anything outside this repository, and git's own history.
- What the program, an agent, a pack, a tool, a check or a test reads.
  Used means used: a path built in code counts, a name match does not
  prove either way, so read the place.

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

## Report, at most 20 lines

Hash; files and bytes before and after of your area; what went, by family;
what stays and why; the `later` list as a file in the scratchpad quoted by
size; checks run, with red names on base and on head.
