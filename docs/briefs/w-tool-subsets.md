ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.

# Unit: each step gets only the tools it needs (cost)

## Why
lab/w-knowledge-access/run.md: every turn of a real agent carries
all 41 custom tool schemas, about 114 KB (~38k tokens), 20 times the
lean prompt. One real turn of a Sonnet role costs about 0.25 USD with
all tools, 0.04 with five. The intake chat and the council are
blocked on this cost.

## Done when
1. A per-step tool subset in packages/runner: from the task's step and
   artifact (and for product loops like the intake chat and council,
   a named loop), code picks the tools that step needs; the always set
   (read, glob, grep, knowledge_search, task_update and the like) is
   small. Define the map as data (one JSON or TS table), test that
   every lifecycle artifact maps to a subset that includes the tools
   its gates require (e.g. artifact_submit where the step submits).
2. Shorten the largest schemas without changing their contract
   meaning: descriptions moved into the pack or the role file,
   schemas kept exact (artifact_submit, release_request first). A
   test fails if any single schema passes a ceiling you set, or if the
   total for any step passes another (say why).
3. The system prompt and tool list come in a stable order so the
   prefix caches across turns; the run record reports cache read
   tokens.
4. Live proof (4kg): rerun lab/w-knowledge-access/run.ts with the
   real tool set (no trimming wrapper) for the ten roles, and one
   3-turn multi-turn run; record cost per turn before and after and
   cache hits. Cap 1.50 USD.

## Out of scope
Pack content, lifecycle, intake chat and council code (they call the
runner; give them the loop names they should pass and say so).
