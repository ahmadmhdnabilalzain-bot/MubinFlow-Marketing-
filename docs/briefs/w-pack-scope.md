ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-pack-scope — an agent opens only the packs of the job's services

Branch: `claude/w-pack-scope`. LEDGER 4on.

## Goal
Today an agent's packs are fixed in `agents/<id>/agent.md` (built by
`tools/build-agents.mjs`), the same for every job. A graphic designer on
a website-only order can still open `out-of-home` or social packs. Make
the packs an agent can open follow the job's services
(`packages/engine/src/marketing/scope.ts` `marketingScope`,
`org/services.json`).

## Decisions (made; do not reopen)
1. Data: `org/pack-services.json` maps every pack id in `skills/` to the
   service ids it serves, or `"all"` for shared packs (taste,
   design-foundations, compliance, uae-market, arabic-editor, the
   agent's own role pack and the like). A test fails if a pack in
   `skills/` has no entry or an entry names an unknown service.
2. Filter at selection: in `packages/runner/src/runner.ts` near line
   134, pass only the in-scope packs to `PackAccess` and `Knowledge`.
   The agent's own role pack is always kept. Do not change the
   `PackAccess` class in `packs.ts` (another unit works near it).
3. No fallback: a marketing run with no services in its config is an
   error, not "all packs". Update callers and tests to pass services.
4. Prompt stays lean: the system prompt lists only the in-scope packs.

## Done when
- Test: a website-only scope gives the graphic designer no social or
  out-of-home pack; `PackAccess` read of such a pack throws
  `PackRefusal`; `knowledge_search` returns no hit from it.
- Test: an all-in-one scope keeps every pack the agent lists.
- Planted fault: drop the filter, see those tests fail, restore.
- `org/ledger-map/4lc-4mx.json` row 4on moves from `missing` to
  `enforced` with the test as evidence; remove its debt row from
  `org/ledger-debt.json`.
- Live run in `lab/w-pack-scope/`: one real maker step (Sonnet, metered,
  under USD 1, no judging; judging is held, LEDGER 4oj) on a realistic
  website-only order for a made-up Dubai bakery, recording
  `packFilesRead` and `knowledgeHits`, showing no out-of-scope pack.
  Do the same selection (no model call) for an all-in-one order.

## Out of scope
`packages/runner/src/packs.ts`, `skills/**` content,
`docs/standards/**`, judge tools, `tools/lib/judging-hold.mjs`.
