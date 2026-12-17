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

# Unit: close the rules units' leftovers

## Why
The eleven rules units left items they could not reach in their own
files. Each is a rule in `LEDGER.md` still in `org/ledger-debt.json`.
Close each in code with a test that fails when it breaks, or say why
it cannot be closed.

## Items
1. 4mm: `gatedCommand` in `tools/lib/usage.mjs` writes no pending
   line before a Claude command call (`gatedFetch` does). A stopped
   run then loses the record of a paid call. Make it write the
   pending line first, like `gatedFetch`, and settle it after.
2. 4el, 4iq: wire the site bar checks (`siteCheckProblems`, see
   `tools/site-bar-check-page.test.mjs`) into
   `packages/marketing/src/marketing/services/job-launch-gate.ts` and
   the build gate, so a page with a failing REQUIRED check is not
   launched.
3. 4lh: a phase gate in `packages/connect-meta` so no Meta spend can
   start before the phase that allows it.
4. 4ma: the batch half of the cost rule: where a step can wait, it is
   sent through the batch path; add a "not live" field on the
   lifecycle where the ledger asks for it. Read 4ma first.
5. 4gj, 4gk, 4gl: routes in `tools/lib/routes.mjs` and
   `tools/lib/services.mjs`, and the zip builder in `apps/web`.
6. 4jn: the judging packs link the website-guide pack.
7. 4he: onboarding prerequisites, as 4he says.
8. `checkUntaggedFacts` wired into `tools/lib/pack.mjs`.
9. 4bw: the edit guard hook (`tools/lead-edit-guard.mjs`) told apart
   from in-session subagents, then wired again in
   `.claude/settings.json` with its test back. Read 4bw and the debt
   entry for lead-4bw-hook.
10. `skills/motion-design/tool-remotion.md` line 41 wording, if it
   breaks a rule a checker names.

Read each rule's text in `LEDGER.md` and its debt entry before
coding. If one turns out to be lead conduct only, leave it in debt
with the reason.

## Out of scope
`packages/social-chain`, social, seo, brand and site-shaders files
(other workers), floor-guide files, master plan files.

## Done when
Each item closed (removed from debt, mapped enforced) or reported
with the reason; planted faults fail then pass; checks pass;
`FROZEN_DEBT` in `tools/ledger-map.test.mjs` lowered to match.
