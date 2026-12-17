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

# Unit: w-references-repo (LEDGER 4nx, 4mg)

## Goal

Rival pictures and videos live in the private repository
`ahmadmhdnabilalzain-bot/MubinFlow-References` (default branch `main`),
each at the same path it has in this repository. This repository keeps
only the `lab/**/*.sha256` lists (`<64 hex>  <path>`). Build the tool
that moves media between the two and make the code use it.

Attach the private repository to your session with the `add_repo` tool
(owner `ahmadmhdnabilalzain-bot`, repo `MubinFlow-References`, access
push), clone it with `--depth 1` to `/home/user/mubinflow-references`.
If add_repo is refused, stop and report.

## Done when

1. `tools/references.mjs` with `pull [list.sha256 ...]` and
   `push <list.sha256>`. Clone path from `MF_REFERENCES_DIR`, default
   `/home/user/mubinflow-references`. pull copies each listed file into
   this checkout (untracked, git-ignored) and refuses any whose sha256
   differs; push copies listed local files there, checks each hash
   first, commits with the session trailer, pushes to `main` with
   `-c push.negotiate=true`. It never writes a picture into a tracked
   path here. Logic in `tools/lib/references.mjs`, testable on temp
   folders.
2. `tools/references.test.mjs`: pull of a good file, pull refuses a
   changed file, push refuses an unlisted or changed file, a missing
   clone gives a clear error. Planted faults.
3. `tools/check-visual-evidence.mjs` and the judge tools that read held
   pictures say how to fetch a missing one (`node tools/references.mjs
   pull <list>`) in their error.
4. `.gitignore` covers every path in every `lab/**/*.sha256` list; a
   test fails if one listed path is not ignored.
5. Fix `tools/media-proofs.test.mjs`: it joins every tracked file into
   one string and is near V8's string limit (about 543 MB tracked).
   Read file by file. Keep what it checks; planted fault.
6. Live run: pull `lab/owner-captures/pictures.sha256` and
   `lab/w-effects-beat/rivals.sha256` into a clean checkout and verify;
   file the output in `lab/w-references-repo/`.
7. Map row 4nx in `org/ledger-map/4lc-4mx.json` becomes enforced with
   your tests as evidence, and its row in `org/ledger-debt.json` goes
   (FROZEN_DEBT in tools/ledger-map.test.mjs must equal the debt
   count).

## Out of scope

Capturing new pictures; packages/; apps/.

