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

Time limit: none; report at every gate (below).
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-site-mubinflow — the mubinflow.ae upgrade, as a real order

## Goal

Drive the mubinflow.ae upgrade through the coded flow exactly as a
client order goes (LEDGER 4lc: no side doors), from intake to a
preview the owner reviews. You operate the flow; the agents do the
work; the lead plays the client. Nothing is published to the live
domain in this unit.

## Decisions (made; do not reopen)

1. Order id `mubinflow-ae-site`. Judging is lifted for this order only
   (LEDGER 4pq, `allow` in `org/judging-hold.json`); every judge run
   must carry it through the job folder's `order-file/order-id.json`,
   never an env variable.
2. Our own site: `--job agency-only`, `--scenario upgrade`, but the
   intake is the real intake chat (`--intake <signed-intake.json>`),
   not a stand-in brief. Sector: let the chat record it (an open
   answer; expect a new sector to be added, LEDGER 4pi).
3. The client is the lead. You must not answer any intake question
   yourself or from a file. For every client turn, send the agent's
   question(s) to the lead with send_message (to "@parent"), end your
   turn, and paste the lead's reply verbatim as the client's turn.
   Send several questions of one stage in one message when the agent
   asks them together.
4. The deliverable list: when the intake agent reads it back for
   confirmation, send it to the lead; the owner types the confirm
   word, and the lead relays it verbatim. Never confirm yourself.
5. Scope (LEDGER 4pl): eight products, Marketing and Insurance Brokers
   live, six coming soon; facts in `docs/briefs/site-v3-client/` are
   for the agents' brand source (logo, palette, company plate),
   uploaded through the intake's brand step, not read by you as
   answers. The old `docs/briefs/site-v3.md` is out of date: unused.
6. No walkthrough films; real app screenshots are allowed; pictures
   by Nano Banana 3 only, through fal (4pm). Site copy never says
   "AI" (4kl). Website Arabic is MSA.
7. Models: agents on Sonnet, judges and the second Arabic check on
   Opus, as `org/runtime.json` says. Everything paid goes through
   `tools/lib/usage.mjs`. No spend cap (4pm), but report real spend.
8. Gates where you stop and report to the lead, then wait:
   a. deliverable list ready for confirmation;
   b. intake signed and the site survey and study filed;
   c. website brief and council record accepted;
   d. concepts made and judged: send the concept pictures' paths
      (committed on your branch) and the judge's verdicts;
      the owner picks;
   e. copy, visuals, design and motion judged;
   f. build and QA done: a preview the lead can open.
   Each report: what was made, judge verdicts, spend so far (from
   jobs usage), anything refused, the next step.
9. Anything below the reference floor never goes to the lead as
   finished (4nt): the loop runs until the judge passes it or you
   report it blocked with the reason.

## Where things are

`tools/visual-flow.mjs` (header lists every command), the runner's
intake chat (see `lab/w-intake-stages/live-run.ts` for how a chat is
driven with real agents and usage metering), `org/lifecycle/*.json`,
`tools/lib/ensure-references.mjs` (judges), `org/intake/website.json`.
Keep the order's job folder under `jobs/mubinflow-ae-site/` and commit
it on your branch at every gate (our own site: no client data).

## If something in the flow is broken

Stop that step and report it to the lead with the exact error. Do not
work round it, hand-write an artifact the flow should make, or edit
the flow's code in this unit: the lead briefs the fix separately.

## Done when

Gate f is reported and the lead says the unit is closed.
