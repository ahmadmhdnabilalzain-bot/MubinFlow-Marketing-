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


# Unit: the chart says only what the code proves (LEDGER 4ln)

## Why
`docs/flow-map/flow.json` is meant to be generated from the code, but
`tools/lib/flow-map-spec.mjs` hand-writes `inCode`, `reason` and
`notInCode` for each step. After today's merges (intake chat, order
wiring, host deploy, order pay, council record, tool subsets) most of
those sentences are false, and no test noticed. The owner will be shown
this chart as proof of how the code works; it must be exact.

## Do
1. For every step in STEPS, replace the hand-written `inCode` with
   probes: each 4lm/4lo/4lu requirement of the step names the code that
   does it (file + exported function or lifecycle row key + the test
   file that proves it). `tools/flow-map.mjs` checks each probe exists
   (file, export, test file present and naming the function) and
   computes `inCode` and the gap text from the probes that fail. A
   requirement with no probe is a gap, worded from the ledger line.
2. Requirements to cover (read the ledger, then find the code; many now
   exist on this branch): sign-up and service pick; intake chat
   (`marketingIntake*`, `packages/runner/src/intake-agents.ts`,
   `tools/lib/intake-gate.mjs`), upgrade vs new scenario (4ls), brand
   source (4lu), the reviewer hand-over gate (4lq); council and model
   mix (`marketingRunCouncil`, council-record); five concepts and the
   time limit; pictures, creative-director shortlist, client pick
   (4lo); static/3D/animated choice (website-motion-choice); payment
   per order (4lt; may still be on claude/w-order-pay, then a gap);
   details led by the agency; build; hosting question and connection
   (hosting-record); adjustments through the chat; live deploy and
   live-check; per-role website-guide pack (4lp; not built yet, so a
   gap).
3. Add each step's agents (role, model from the agent file) and what
   each passes to the next (artifact ids), all read from code.
4. A test fails when a probe names a missing file, export or test, and
   when flow.json is stale (`gen:check` style). Plant: delete an
   export a probe names; rename a test; edit flow.json by hand.
5. Make `npm run gen` regenerate flow.json.
6. Render the chart: `tools/flow-map-html.mjs` writes
   `docs/flow-map/index.html` from flow.json only (no hand text): one
   lane per step in order, agents and models, artifacts passed, gates,
   client touch points, and gaps shown in red. No external scripts;
   plain HTML/CSS/inline SVG; works offline; under 300 lines per file.

## Out of scope
Building any missing feature. Pack text. `skills/website-guide`
(another worker is building it; read it if present).

## Live run
Run `node tools/flow-map.mjs` and the HTML writer on the merged branch,
capture the page with `node --import tsx tools/capture.mjs
file://.../index.html --out lab/w-chart-truth/` and list in
`lab/w-chart-truth/run.md` every gap the code now reports and why. No
paid calls; cap 0 USD.
