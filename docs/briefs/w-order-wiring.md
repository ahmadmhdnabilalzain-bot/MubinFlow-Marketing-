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

# Unit: wire the owner's website order into the lifecycle (4lm, 4lo)

## Order the code must enforce (client case)
intake (signed, with the website study when scenario is upgrade) ->
council record -> website-concept -> website-concept-pictures (the
creative director gates which pictures reach the client) -> client
pick (binding: it chooses the design) -> motion choice (static, 3D or
animated, chosen by the client) -> payment (order paid) ->
website-build and the rest -> hosting -> adjustments -> live deploy.
Our own site: same, with sign-up, the intake chat and payment skipped
by a recorded stand-in (the own-site flag already in visual-flow).

## Done when
1. `org/lifecycle/production.json` website-concept needs: the signed
   intake (client-brief), assessment-website when the job's scenario
   is upgrade, and a council record; marketing-strategy and
   brand-guidelines become optional inputs (cited when present, never
   required). Test both scenarios and a missing council record.
2. Client pick is binding: website-concept-pictures' clientPick
   chooses the design that every later step builds; the creative
   director's choice becomes the shortlist gate (which pictures the
   client sees), not the final pick, on client jobs. On our own site
   the owner picks. Update `tools/lib/step-loop.mjs` and the contract
   (`marketing-art-website-concept-pictures.ts`), with tests.
3. A new artifact `website-motion-choice` (contract + lifecycle +
   document shape): the client's choice of static, 3D or animated,
   after the pick. website-motion is made only for 3D or animated;
   static skips it by rule (test both).
4. Payment gates the build: `org/lifecycle/execution.json`
   website-build needs the order paid (find how the engine records a
   paid order: packages/engine pay-gate.ts, billing; packages/signup
   pay.ts) after the motion choice; the job itself may start unpaid
   (intake, concepts, pictures). Engine test: build refused unpaid,
   starts paid; own-site job exempt by recorded flag.
5. Do not touch website-launch's needs (another worker owns hosting,
   adjustments and deploy there).
6. Wire the council: the concept step accepts the council's output.
   The council code is on branch claude/w-council (not merged yet);
   define the council record's shape as an interface in your contract
   change only if it is not there, and say so; the lead reconciles.

## Live run
Run `tools/visual-flow.mjs` through one client case and our own case
on temp copies, showing each REFUSED line for a skipped step and the
full order passing. No paid call. File output.
