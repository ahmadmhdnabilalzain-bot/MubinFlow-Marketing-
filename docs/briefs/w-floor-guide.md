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


# w-floor-guide: the agents turn the floor sites into guidelines

Read LEDGER 4mg, 4mh, 4mi, 4mj, 4lc, 4ly, 4me, 4db first.

The owner: an agent studies all the floor sites and, from that,
writes the list of what must be considered: guidelines. The makers
follow them and the floor gate checks them. Made by our agents
through the coded flow (4lc), never written by hand.

## Goal 1: the guidelines step, in code

`marketingFloorGuidelines(...)` in packages/marketing (a new service
file and its contract schema):

- input: every study file under skills/web-developer/library/floor/
  (the owner's sectors and floor/added/), read in full;
- writer: the creative director's seat (gemini-4-carbon through the
  gateway, as in 4ly), metered through usage.mjs;
- output, schema-checked: for each of the ten points of 4mi, the
  guidelines every site must meet (general), then for each sector the
  extra guidelines of that sector. Each guideline is one plain,
  checkable sentence ("the phone menu opens in one tap and shows the
  main action"), with the ids of the sites it rests on (at least two
  for a general one), and how the gate checks it (picture, page
  capture, film, or measure). No guideline cites a site not in the
  files; none copies a site's words or brand;
- checker: a second agent of the other model family (the web
  developer's seat) reads the guidelines against the study files and
  refuses any that is vague, unchecked, not backed by the cited
  sites, or below what the files show; at most 2 rounds back to the
  writer, then held for the operator;
- written to skills/web-developer/library/floor/guidelines.md (and a
  JSON twin the code reads), with a hash of the study files; when a
  study file changes the guidelines are stale and the flow refuses
  to use them until rerun (a test plants a changed file).

## Goal 2: the guidelines are used

- `marketingFloorGuidelinesFor(sector)` returns the general plus that
  sector's guidelines (all sectors' general set for an unmapped one);
- the makers' packet (concept, design, build steps) carries them;
- the floor gate's verdict lists each guideline as met or not met,
  and any not met sends the work back like a low score.

The registry, packet and judge are being built now by w-floor-gate
(branch claude/w-floor-gate). Build Goal 1 first. For Goal 2, merge
w-floor-gate when the lead tells you it has landed in keen-hawking,
then wire into its functions; do not edit its files before then.

## Live run

Once the floor study files exist in keen-hawking (the lead will tell
you; w-floor-a and w-floor-b first, w-floor-c and w-floor-d later),
merge it and run the step for real; file the guidelines, the
checker's record and the cost in lab/w-floor-guide/. Until then, test
with a small set of real study files from craft/ only in tests.

Tests with planted faults: a guideline citing an unknown site is
refused; a general guideline on one site is refused; stale hash
refused; checker refusal sends it back; packet carries them; gate
verdict lists each.

Budget: no cap (LEDGER 4md); internal job, metered; report the spend.
