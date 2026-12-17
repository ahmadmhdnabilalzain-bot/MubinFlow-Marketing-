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

# Unit: w-references-wired (LEDGER 4ny, 4nx, 4nt, 4nu)

## Goal

Every agent, gate and judge that makes or checks a piece reaches what
it needs before it acts, and refuses to act on a partial set: the
knowledge pack of its agent, the floor guidelines
(`org/floor-guidelines.json`), the visual evidence
(`org/visual-evidence.json`) and the reference pictures, which live in
the private repository `ahmadmhdnabilalzain-bot/MubinFlow-References`
and are fetched by hash with `tools/lib/references.mjs` (4nx).

Attach that repository with the `add_repo` tool (owner
`ahmadmhdnabilalzain-bot`, repo `MubinFlow-References`, access read),
clone `--depth 1` to `/home/user/mubinflow-references`. If add_repo is
refused, build and test everything on temp folders, and say so.

## Done when

1. Find every entry point that judges or makes a visual piece: the
   floor gate and final approval (contract, marketing, apps/web
   visual-evidence, `tools/` floor and judge tools), media-review,
   effects-beat, card and kit verdicts, the step loop's maker steps.
   List them in `org/reference-consumers.json` (path, export, what it
   needs: pack, guidelines, evidence, pictures).
2. One function per side, e.g. `marketingEnsureReferences(needs)` in
   the package and `ensureReferences(needs)` in tools: pulls any
   missing hash-listed picture from the clone, checks hashes, checks
   the pack and guidelines files exist and their study hash is
   current, and throws "references missing: ..." naming each gap. No
   silent skip, no fallback to a smaller set.
3. Every listed entry point calls it before acting. A test reads
   `org/reference-consumers.json` and fails if an entry point does not
   call it, and a scan test fails if a new judging or making export
   is not in the list. Planted faults for both.
4. A held picture missing locally and missing from the clone fails the
   gate as not seen; never as passed.
5. Live run today: delete the local copies of
   `lab/owner-captures/**` pictures, run the card verdict or the floor
   gate on a real piece, show it fetched them by hash and judged; then
   point MF_REFERENCES_DIR at an empty folder and show the refusal.
   File it in `lab/w-references-wired/`.
6. Row 4ny in `org/ledger-map/4lc-4mx.json` enforced with your tests
   as evidence; its row in `org/ledger-debt.json` removed.

## Out of scope

Capturing new pictures; changing what any gate scores.

