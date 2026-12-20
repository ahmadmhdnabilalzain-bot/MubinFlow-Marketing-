ROLE: WORKER

# GU units: one gaps unit from `docs/plan/gaps-units.md`

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Your unit

The session prompt names one unit id (for example `gu-ads-form`).
Its section in `docs/plan/gaps-units.md` is your brief: the rows it
closes, the files it creates and changes, its tests, its needs and
its live proof. Read that section and the "Rules for every unit"
section, nothing else of the plan.

## The lead's rulings for every unit

- Files: create and change only the files your section names. If the
  work truly needs another file, stop and report; never touch a file
  another unit names (the plan lists them).
- `org/workflow-gaps.json`: do not edit it. Put the row edits you
  want (row id, new status, code and test pointers) in your report.
- UAE only (4fq): where a section says "any Arabic dialect", the
  choices are Emirati Arabic, Modern Standard Arabic or English.
- Prices are held (4ro): show no price, store none; where a package
  needs a price, use the existing "no price" path.
- Judging and real accounts are held (4sm, 4ua, 4uo): a model step or
  an ad platform call uses its recorded stand-in or a read-only
  check, as the plan says. No real ad account is created or changed;
  no real person is contacted.
- Ad platforms (4un: every ad platform): build each to the platform's
  current public API docs; read them with `node tools/web.mjs read
  <url>`. No credentials are requested.
- Checks: run your unit's new tests and the existing test files of
  every package you change (`pnpm --filter <pkg> test` or the
  package's test script), `node tools/check-lines.mjs`, and
  `npm run typecheck` if you change TypeScript. Do not run the whole
  `npm run check`; the lead runs it at integration.
- Live proof (4kg): as your section says, filed in
  `docs/verification/<unit id>.txt`.
- 80-character lines, files under about 300 lines, functions under
  about 30, British spelling, no client names.

## Branch and report

Branch `claude/<unit id>` from `origin/claude/magical-wright-yhgtbn`
(fetch it fresh); push there only; no pull request; no sub-sessions.
Time limit 3 hours. Report to the lead session: files changed, test
outputs, the live proof, the row edits for `org/workflow-gaps.json`.
