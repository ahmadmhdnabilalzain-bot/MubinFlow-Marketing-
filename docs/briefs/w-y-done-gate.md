ROLE: WORKER

# W-Y: acceptance register and done gate (LEDGER 4st)

Branch: claude/w-y-done-gate, cut from origin/claude/keen-hawking-l3f8cw.
Push only there. No pull request. Time limit: 3 hours.
Report to the lead session by send_message when done or blocked.

## Goal

Nothing is called done unless a filed record proves it (owner, 4st:
"dont consider something is done unless its proven"). Build the
register and the code gate that enforces this.

## Done when

1. `org/acceptance/<unit-id>.json`, one record per accepted unit:
   - `unit`, `branch`, `sha`, `date` (ISO), `ledger` (ids it serves);
   - `checks`: list of {cmd, output} where output is a filed path
     under `org/acceptance/runs/` holding the real command output,
     dated the same day as `date`;
   - `live`: path of the live run output (4kg), required;
   - `visual`: true if it makes anything a person sees; then
     `uiBans` (path of a passing `tools/check-ui-bans.mjs` output)
     and `doorTrace` (path of a door usage log carrying the bound
     rules version) are required (4ss);
   - `review`: the lead's review line (who, date, what was read);
   - `gaps`: list of open gaps, may be empty;
   - `status`: "done" or "not done".
2. `tools/lib/done-gate.mjs` exports `recordProblems(rec, fs)` and
   `gateProblems(dir)`. Problems include: any missing field; a
   referenced file that does not exist; check output not from the
   same day; `status` "done" with a non-empty `gaps`; a check output
   containing a failing count (`# fail N` with N>0, `failed`,
   `error TS`) while status is "done"; visual without uiBans or
   doorTrace. If `tools/check-ui-bans.mjs` is not yet on keen, a
   visual record cannot be "done": say so as a problem, do not stub.
3. `tools/done-gate.mjs` CLI: exit 1 on any problem; prints them.
4. HANDOVER guard: a test fails if `HANDOVER.md` contains a line
   matching `/\b(done|accepted|merged)\b/i` that names a unit id
   (pattern `W-[A-Z][0-9a-z]*`) with no record in `org/acceptance/`
   whose status is "done". Read only; do not edit HANDOVER.md.
   If existing HANDOVER lines fail, list them in the report: the
   lead fixes HANDOVER, not you. Make the guard skip lines starting
   `- not done:` so the lead can record open items.
5. `tools/done-gate.test.mjs` with planted faults for each problem
   above, and the guard test. Wire both into `npm run check`.
6. Seed records for the units merged on keen today that you can
   prove yourself: re-run their checks on keen head, file the
   outputs, mark status honestly. Units: w-j-readback (09c37d57a,
   after it is merged; if not merged, skip), W-H3 engine, W-F2
   notify, W-T2 door. A unit you cannot prove gets "not done" with
   the gap named.
7. Live run (4kg): run the gate over the seeded register and file
   the output at `org/acceptance/runs/gate-live.txt`.

## Out of scope

Any file outside tools/lib/done-gate.mjs, tools/done-gate.mjs,
tools/done-gate.test.mjs, org/acceptance/, package.json (check
script line only). Do not touch LEDGER.md, HANDOVER.md, org/ledger-*.

## Checks to run before reporting

- `node tools/check-lines.mjs`
- `node --test tools/done-gate.test.mjs tools/ledger-map.test.mjs`
- `node tools/done-gate.mjs org/acceptance`

## Rules

Lines at most 80 chars, files under ~300 lines, functions under ~30.
British spelling. Public repo: no client names, figures, secrets.

## Report

Branch, sha, test counts, gate output, the HANDOVER lines that fail
the guard, and every gap.
