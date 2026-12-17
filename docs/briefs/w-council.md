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

# Unit: the concept council (4lm steps 4-5)

## Done when
1. New module (packages/marketing `services/council*.ts`, contract
   `marketing-council.ts`): takes the signed intake (client-brief with
   website study) and runs a council of at least three members on
   different model vendors at the same time: Claude (runner, agents'
   own agent.md so packs are reachable), Gemini through the relay
   (`packages/media-gen/src/relay.ts`, `gemini-review.ts` shows the
   call), and a third (a different Claude model counts only if no
   third vendor is reachable; say which in the report).
2. Round 1, brainstorm: each member answers the sector, what makes
   the site attractive, what extra value we can give. Round 2, each
   member sees all round-1 notes and drafts whole-page concepts (LEDGER
   4lj: layout and section order, type, colour, hero, how product and
   work are shown, motion, its own message and headline). Round 3:
   the members cross-review and the council returns five, recorded
   with who drafted and who backed each.
3. Timing: the whole council is timed; target 2 minutes, hard limit 5
   minutes, enforced in code (timeout; a run over 5 minutes is
   refused as a record, with a test).
4. Output is valid for the concept contract: it must pass
   `checkConceptBreadth` (on branch claude/w-concept-breadth; merge it
   if not yet on your base) and the blind bench against
   `docs/references/owner-concepts/gemini-five.md` (lose = refused).
5. Do not edit org/lifecycle, step-loop.mjs or the existing concept
   contract files: the lead wires the council into the lifecycle
   after merging. Export one entry point and say its name.

## Live run
Run the council once on our own site's stand-in brief (lab/client-
zero/work) and once on an invented UAE client, cap 1.50 USD total.
File the five, the timings, per-member output and costs.
