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

# Unit: agents reach their knowledge, smartly (LEDGER 4lp, 4ln)

## Why
A live run (lab/flow-map/knowledge-run.md on claude/w-flow-map)
put three agents through the real runner with a question only their
own pack answers. None answered; packFilesRead was empty; each turn
cost 0.1-0.5 USD. Causes: the whole agent.md (about 72 KB) is the
system prompt; the only search is a line regex (a question in other
words finds nothing); nothing gives an agent the rules for its step.

## Done when
1. Lean system prompt: `tools/build-agents.mjs` and
   `packages/runner/src/prompt.ts` give the model only the role, the
   operating protocol and the hard rules (bans, never-do lists) in
   the prompt; the long material stays in the packs. Agent prompt
   size drops at least 4 times; a test fails if any agent's prompt
   passes a set ceiling (choose it, say why).
2. A knowledge search tool for every agent, `knowledge_search`, in
   packages/runner (beside read/glob/grep in packs.ts/tools.ts):
   ranked search over the agent's packs by section (heading + text),
   tolerant of other wording (stemming, synonyms list, BM25 or
   similar; no paid embedding), returning the best sections with
   their file paths. A generated index per pack (headings, tags,
   file) built by `npm run gen`, checked by gen:check.
3. Step-aware preload: for each task, code adds to the first message
   the rule sections that match the task's artifact and stage (from
   the index), labelled by file, so the agent starts with the
   do's and don'ts for its step. Test per website-path artifact.
4. The runner checks a cost estimate before each turn and stops a
   run that would pass its limit (test).
5. `MarketingTask.jobNumber` accepts internal jobs `INT-<name>`
   (contract test).
6. Live proof (4kg): run `lab/flow-map/knowledge-run.ts` (from
   claude/w-flow-map; merge it) on all ten website-path roles through
   the real runner, one pack-only question each, and five questions
   asked in words different from the file's. Pass bar: at least 9 of
   10 roles and 4 of 5 reworded answer correctly, citing the file;
   packFilesRead or knowledge_search hits recorded per role. Cap 2.00
   USD in total (SDK cost figure). Record before and after cost per
   role.

## Out of scope
Pack content, lifecycle, step-loop, concept contract, council code
(another worker adds a shared skills/website-guide pack and will
regenerate agents: keep the build change mechanical so a regen after
both merges is clean).
