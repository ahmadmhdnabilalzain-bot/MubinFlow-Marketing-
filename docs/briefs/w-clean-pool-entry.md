ROLE: WORKER

# W-CLEAN-POOL-ENTRY: nothing enters the clean pool untried (5cs)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner: "nothing goes in until it's tested and it's used and it's written
in the right way. We don't want to keep on adding stuff, then auditing and
finding errors, and the loop keeps on going."

Branch claude/w-clean-pool-entry, base claude/adoring-rubin-ijyjx6. Push
there only; no pull request.

## Build
1. `clean-pool/entries.json`: one row for every file an agent can be given
   from `clean-pool/` (cases, sheets, pages): path, sha256, writer's
   session, `tried` (path of the filed run), `used` (path of a job's output
   an agent made with it, and who looked at it), `read` (second reader's
   session, never the writer's, and what was mended), date. A case may share
   one `used` record with the cases opened in the same job.
2. `tools/clean-pool-entry.mjs check | add | status`. `check` fails on: a
   file with no row; a changed file whose row was not renewed; a proof path
   that is missing or empty; reader = writer; a page over 150 lines (a case may
   be longer) or a
   line over 80; the finder's own check failing; a claim twice with two
   values (figures and settings named by the same key in two pages). `add`
   refuses to write a row whose proof it cannot open. `status` counts what
   is tried, used and read.
3. The served pool: the loader (`tools/lib/clean-pool*.mjs`, and the door on
   claude/w-clean-pool-door) hands an agent only files with a full, matching
   row; a file without one does not exist for it. Give the door's worker one
   function to call; do not edit their files.
4. In `npm run check`, a CI leg and tools/lead/push.sh, under 10 seconds.
5. First rows, HONEST: read docs/verification/clean-pool/ for what was really
   done to each file. Where `used` is not there yet, leave it empty: the
   check then has one mode, `--draft`, that lists such files and passes only
   before the pool is confirmed; the file names its end: the lead removes
   the mode with the confirmation. No row is made to look better.

Tests first; each refusal has a test that fails without it. Try to cheat it
five ways yourself (copy a row, empty proof, edit after, own reader, rename)
and file the attempts in docs/verification/clean-pool/entry.md.

Checks: node tools/check-lines.mjs, node tools/check-names.mjs, node
tools/weak-tests.mjs, node --import tsx --test tools/clean-pool*.test.mjs.
60 minutes. Report to the lead by send_message: hash, what it refuses, the
status count, what could still slip through.
