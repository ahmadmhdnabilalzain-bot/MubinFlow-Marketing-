# Join: five finished units on the lead branch

ROLE: WORKER

Branch `claude/int-b`, made from `origin/claude/zen-fermi-i987q2`.
Time limit 90 minutes. `docs/briefs/p-common.md` binds you (how
you work, checks, rules, report). Report to the lead (the session
named in your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names; the end
of `HANDOVER.md` ("When merging units").

## Goal

One branch that holds the lead branch and these five, in this
order, each merged as it stands on the remote, passing the full
check: `claude/s4-rd` (a client's papers), `claude/s4-wa` (a
viewer that watches and hears), `claude/s4-fl` (the field
library), `claude/s4-ed` (the edit suite), `claude/s3-join-fam`
(the effect families and render speed).

## Decisions already made

1. **You join; you do not change what a unit does.** A conflict
   is settled by keeping both units' lines where they are
   independent (lists of collections, exports, options of the
   pilot's host, the lockfile), and by generating again where the
   file is generated (`agents/`, `skills/document-shapes/`,
   `docs/standards/product-policy-*.md`: take either side, then
   `npm run gen`). Where two units changed the same behaviour, do
   not choose: stop on that file, keep the earlier unit's version,
   and report the two versions to the lead.
2. **A test that fails after a merge is reported, not edited**,
   unless the cause is a count or a list that the join itself
   changed (a number of tools, of documents, of packages): correct
   that and say so.
3. **After each merge**: install, generate, and run the tests of
   the packages that merge touched. After the last: the full
   check.
4. **Studio assets.** Fetch them
   (`pnpm --filter @payroll/marketing-studio assets`) so that the
   rendered tests run rather than skip; say how many tests ran and
   how many skipped in each package.

## Report

As `p-common.md` asks, and: every conflict, with the file and how
you settled it; every count you corrected; every test you saw
fail and why; the tests run and skipped in each package.
