ROLE: WORKER

You work in the repository ahmadmhdnabilalzain-bot/MubinFlow-Marketing-
(public). Read CLAUDE.md "Worker" and "Everyone", then this brief only. Do the
work yourself, no sub-sessions, no owner questions. Start: `git fetch origin
claude/w-closed-loop` and branch `claude/w-old-store` from it. Time: 90 min.

GOAL: a store that the version on main wrote opens on the newest version, and
every record of work we still sell is read whole. Nothing stored is changed.
A record of removed work is not read; a removed value inside a list is left
out; a removed key is dropped on reading. No new field makes an old record of
sold work unreadable without it being seen.

WHERE: packages/marketing/src/marketing/ports/stored-retired.ts (the one
place), read by packages/host-file and packages/host-pg. Tests:
packages/host-file/tests/old-store.test.ts (99 stored documents) and
packages/host-pg/tests/old-values.test.ts.

STATE: seven assessments, agency-recommendation, win-plan and the
collections plan-approval, plan-shown, service-price left the code. They are
now named in stored-retired.ts and the store opens, but `measurement-plan` of
the 99 is no longer read though it is still made: find which field, and mend
the reading (or the schema, where the new demand is a mistake).

DO, in this order:
1. old-store.test.ts green; its snapshot of kinds NOT read may only gain
   removed kinds. Say in the report why each listed kind that is still made
   today (community-rules, cro-audit, qa-report, project-plan, task-log,
   optimisation-plan, disclosure-record) is there; read it where you can.
2. The other collections. Read `git diff origin/main HEAD --
   packages/contract/src packages/marketing/src/marketing/ports` for every
   removed key, value and new required field of a STORED record (orders:
   `tier`, `creditFils`, `creditFrom`, `creditedTo`, `orderedServices`, line
   kinds `study` and `boosting` with `taxNote`; budgets `via`; charges
   `for.kind: "plan"`; piece `planApproval`; talks `was`, `settledBy` and
   removed channels; actions; platform `pinterest`). Write, with made-up
   data, one record of each stored collection as main's schemas accept it
   (check them against main's own code with `git show origin/main:<file>`
   in a scratch worktree outside the repository), file them as a second
   fixture, and test that the store opens and each still-sold record is
   read on both stores. The same for the sign-up's own order store
   (packages/signup).
3. A guard: a test that fails, by name, when an artifact kind or a
   collection leaves the contract without being named in stored-retired.ts
   (keep a checked list of every kind that ever was).

RULES: never skip or loosen a test; British spelling; lines at most 80; no
client names; no dependency; never commit files under spend/ or jobs/. Run
package tests with `ANTHROPIC_BASE_URL=http://127.0.0.1:9
HTTPS_PROXY=http://127.0.0.1:9 NO_PROXY=127.0.0.1,localhost npx vitest run
<names>` in the package; tools tests only as `node tools/tmp.mjs --tsx node
--test <files>`; `npx tsc --noEmit -p .` in each package you touch; `npm run
-s gen:text` and `node tools/check-lines.mjs` before each commit. End every
commit title with `[skip ci]`. Push only to claude/w-old-store. No pull
request.

REPORT to the session that started you (send_message to "@parent"): head,
what was unreadable and is read now, numbers of tests, anything left.
