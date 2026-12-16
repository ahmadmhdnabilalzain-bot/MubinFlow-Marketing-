ROLE: WORKER

# Brief: the flow map, generated from code (LEDGER 4ln)

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch `claude/w-flow-map` from `claude/keen-hawking-l3f8cw`. Push
only there. No pull request. Time limit: 3 hours.

## Goal

The owner wants one chart of how work moves between the agents from
sign-up to payment, and proof in the same chart that each agent can
reach its knowledge, rules and do's and don'ts. Read LEDGER 4lm and
4ln first.

## Done when

1. `tools/flow-map.mjs` reads the code only (org/lifecycle/*.json,
   agents/*/agent.md, org/roster or equivalent, skills/*/ and the
   step loop in tools/lib/step-loop.mjs) and writes
   `docs/flow-map/flow.json`: the ordered steps of the website job
   (sign-up, intake, website study, concepts, pictures, client pick,
   build, launch, invoice/payment), for each step: the artifact, the
   role that makes it, roles that review or sign, what it needs, what
   the client sees, and the gates in code that refuse a skipped step
   (file and function).
2. For each role on the path: its model, its packs (from agent.md
   `skills:`), whether each pack folder exists and passes
   validate-pack, and the pack's rules files (do's/don'ts, bans,
   frameworks) by path and count.
3. `tools/flow-map.test.mjs` fails when flow.json differs from what
   the code gives (stale chart), when a role on the path has a
   missing pack, or when a step has no gate. Plant each fault and file
   the failures in `lab/flow-map/proofs.md`.
4. Gaps are reported, not hidden: where 4lm describes a step the code
   lacks (for example the council of several models, the 5-minute
   limit, the static/3D/animated question), flow.json marks it
   `"inCode": false` with the reason. Do not build those steps.
5. Live knowledge proof (LEDGER 4kg): for each role on the path, run
   that agent (Sonnet subagent from its agent.md, through the metered
   gateway tools/lib/usage.mjs, internal job, cap 1.00 USD total) with
   one question only its own pack answers (pick a specific rule from
   its pack, e.g. a ban or a number). Record question, answer, the
   pack file the answer came from, and pass/fail in
   `lab/flow-map/knowledge-run.md`. A fail is reported, not fixed.

## Out of scope

No change to lifecycle, contract, step-loop or pack content: another
worker is changing the concept stage now. Read them only.

## Checks

check-lines, gen:check, check:a, `node --test tools/*.test.mjs`.
Lines at most 80 characters. British spelling. No client names.

## Report

Branch and commit, the step list with inCode true/false, the
knowledge-run table (role, pass/fail), cost, and every gap found.
