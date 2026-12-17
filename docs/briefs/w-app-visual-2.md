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

# Unit: w-app-visual-2 (LEDGER 4nt, 4ns)

## Goal

Finish the client app screens (apps/web) to the reference bar. The
first unit (branch `claude/w-app-visual`, commit 7476ac82) restyled
home, sign-in, sign-up, states and numbers. Merge that branch into
yours first and build on it.

## Done when

1. Like-for-like references: capture app and dashboard screens of the
   rivals in `org/social-rivals.json`, `org/brand-rivals.json` and
   `org/design-rivals.json` that show a client dashboard publicly
   (product tour pages, public demo screens). Never get round a bot
   check or a sign-in. Rival pictures are never tracked here (4mg):
   list them in `lab/w-app-visual-2/refs.sha256` and push them to the
   private repo with `node tools/references.mjs push` (attach
   `ahmadmhdnabilalzain-bot/MubinFlow-References` with add_repo,
   access push; if refused, keep them local and say so).
2. Fixture data with an open order, a job in progress, a chat with
   messages and a plan with tiers, so screens are judged full, not
   empty.
3. Screens: figures (hierarchy, chart, numbers), piece review, plan
   (empty and full), setup, chat, run report (pilot package raw floats
   fixed through the number helpers), each en and ar, light and dark,
   390 and 1440 wide. Arabic: icons and arrows flip, no orphan words.
4. Imagery: sample imagery made with Nano Banana through the metered
   gateway, own pictures only, cost logged.
5. Side-by-side sheets ours vs the like-for-like references (sheets
   untracked, listed by hash); the 5 browser tests the first unit
   left failing fixed or shown stale with the reason.
6. Live run: screenshots of every screen filed under
   `lab/w-app-visual-2/after/` (ours only, tracked), plus the floor
   verdict where it can run.

## Out of scope

The public marketing site; payments logic.

