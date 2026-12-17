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
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).
# Unit: w-judge-scroll

Goal: the visual floor judge sees a phone screen as one full-page
picture. A person sees it one viewport at a time, scrolling, and sees
horizontal strips, folds and sticky bars move. Pieces built for a phone
(a swipe strip of tier cards, a folded receipt) lose points because
the judge only sees the first card or the closed fold. Make the judge
see phone screens as a person scrolls them, applied the same way to
our screens and to every reference, so the comparison stays fair.

Done when:
1. Phone capture for the floor judge gives an ordered set of viewport
   pictures (390 x 844) down the page, plus one picture per horizontal
   strip scrolled and per fold opened (found by the page structure:
   scroll-snap containers, details/summary, aria-expanded), with a
   cap on the number of pictures and the full-page picture kept too.
2. The judge brief (read `packages/marketing/src/marketing/services/
   floor-all-judge.ts` and the floor judging code it uses) takes the
   set in order and says so; desktop is unchanged.
3. References are judged with the same capture: list the reference
   captures this needs and recapture them for the app group (`appui`)
   only, through the existing capture tool, rival media to the private
   references repo only (add_repo
   `ahmadmhdnabilalzain-bot/MubinFlow-References`).
4. Tests: the capture finds strips and folds on a fixture page; the
   judge input is built the same way for ours and a reference (a test
   fails if one side is given the set and the other is not); planted
   faults seen failing.
5. Live run, no paid judging: produce the picture sets for our app
   plan and home at 390 (run the app locally with the demo sign-in,
   `--demo-signin`, from branch `claude/w-app-design`: merge it into
   your branch read-only for the run, do not change its files) and for
   two appui references; put ours in `lab/w-judge-scroll/`.
In scope: the floor capture and judge input code (tools/floor-*.mjs
except tools/floor-social.mjs, packages/marketing floor services,
packages/web-capture if the capture lives there), their tests,
`lab/w-judge-scroll/`.
Out of scope: `tools/floor-social.mjs` (another unit), `apps/web`.
Paid model spend: none.
