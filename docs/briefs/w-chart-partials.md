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

Time limit: 3 hours.

# Unit: the chart's ten partial steps proven (LEDGER 4ln)

## Why
`docs/flow-map/index.html` (from `node tools/flow-map.mjs` and
`node tools/flow-map-html.mjs`) shows 49 steps: 39 proven, 10 partial:
start, floorg, pay, hosting, guide-have, guide-build, host-guide,
host-grant, host-set, host-revoke. Each lacks "every agent of the step
is read from code"; hosting also lacks a test of the connect path
(`marketingConnectNext` in `packages/domain-connect/src/hosting-next.ts`;
`connectPath` is called by nothing).

## Do
1. For each of the ten steps, make its agents come from code (the
   agent registry, lifecycle rows or the gate that runs the step), as
   the 39 proven steps already do; read how they do it in
   `tools/lib/flow-map-spec.mjs` and follow that pattern. If a step
   truly has no agent (pure code), make the spec say so from code
   and count that as proven only if the probe checks it.
2. Hosting: wire `connectPath` where the flow needs it or remove it,
   and add a test that walks marketingConnectNext through each answer
   (have domain / buy one / already on our host) and fails if a path
   breaks.
3. Regenerate flow.json and index.html; gen:check passes.
4. Live run: run the hosting next-step for a realistic case (a
   GoDaddy domain, a Cloudflare domain) with the real tools, no DNS
   change to any real domain; file output.

## Out of scope
`packages/domain-connect/src/guide-*.ts`, `screens/` (another worker),
floor-guide, council, runner files.

## Done when
The chart shows 49 proven, or names in its own gap text exactly what
is left and why; tests fail on planted faults; all checks pass.
