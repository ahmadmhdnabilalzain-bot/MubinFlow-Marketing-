ROLE: WORKER

# W-GAP-TRIAGE: re-mark rival gap rows by the owner's decisions (4sl)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Standards: docs/standards/judge-standards.md.

Goal: every open or building row in `org/rival-gaps/*.json` carries
the status that the owner's decisions give it, so the launch gate (no
open or building row, 4sl) is true and nothing deferred is lost.

Decisions (quoted from LEDGER.md; do not re-interpret):
- 4wa: "Dont spend more time on arabic. We will launch with the current
  existing level we reached and do upgrade on weekly basis." Arabic
  rows do not hold the launch.
- 4wb/4we/4wf: 4K is "not a launch blocker and it stays for later";
  due 2027-01-21. "We dont do self service generators so exclude":
  self-serve logo generator rows are an exception.
- 4wd: "There isnt edit any time in app feature. No studio brief and
  meetings. Exclude them": exception.
- 4wh: trained characters, enlarge with new frames, relight real
  footage: "Leave them for later. Don't exclude them totally ... not a
  launch blocker".
- 4so: domains and markets outside the UAE are an exception; UGC and
  shoots launch as talent sign-up only (4wc).

Do:
1. Add a status `after-launch` to the rival-gaps schema and checker
   (tools/rival-gaps*.mjs and their tests). An after-launch row must
   carry `deferredBy` (a ledger id among 4wa, 4we, 4wh) and `due` (an
   ISO date). The launch gate treats it as not blocking. A planted
   test must show that a row with no deferredBy, or with a ledger id
   outside that list, fails.
2. Re-mark rows: Arabic (unit owner:4me, or Arabic aspect rows) as
   after-launch 4wa, due 2027-01-31; 4K as after-launch 4we, due
   2027-01-21; the three 4wh rows as after-launch 4wh, due 2027-01-31;
   self-serve, edit-any-time and studio-meeting rows as exception
   (4wb, 4wd) with the quote; out-of-UAE rows as exception (4so).
   Change only rows whose text clearly matches a decision; list every
   row you changed and every borderline row you left, with its id.
3. Leave alone: owner:4sm, owner:4tr (judged later), owner:4ro
   (prices), owner:4uo (ads package), owner:human-call (owner to
   decide), and every row with a build unit.
4. Run node tools/rival-gaps-index.mjs and commit the regenerated
   docs/plan/rival-gaps.md. Print the before and after status counts
   per service, plus the open or building rows that remain and
   what each one waits on.

Checks: node --test tools/rival-gaps*.test.mjs, node tools/check-lines.mjs.
Branch `claude/w-gap-triage` from `claude/magical-wright-yhgtbn`; push
there only; no pull request. Time limit 45 minutes. Report to the lead
by send_message: counts, changed ids, borderline ids, test output.
