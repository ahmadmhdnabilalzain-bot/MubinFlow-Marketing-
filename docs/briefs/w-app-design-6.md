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

# Unit: w-app-design-6 (app screens, round 6, judged as scrolled)

## Why
Round 5 (`claude/w-app-design`, 291061215) left the client app below
the app references on every screen judged: home 390 median 5.78, plan
390 5.33, figures 1440 6.22, against references near 8. The gaps are
aesthetics (5.2 vs 8), imagery (5), originality (5) and layout (5).
Small changes moved the score by 0.1 to 0.3; this round must change
the look boldly, not tune it. LEDGER 4nt: nothing visual below the
references reaches the owner or a client. The owner approved USD 15
for this round (LEDGER 4oc). The judge now sees a phone as a person
scrolls it (`claude/w-judge-scroll`, 77786e5d3): use it.

## Start
Branch from `origin/claude/w-judge-scroll` (it holds round 5 and the
scroll judge), then merge `origin/claude/keen-hawking-l3f8cw` into it
and resolve. Read `lab/w-app-design/live-run.md`,
`lab/w-app-design/direction.md`, the round 5 verdicts in
`lab/w-app-design/floor/` and `lab/w-judge-scroll/README.md`. Pull
the references: `node tools/references.mjs pull
lab/w-app-design/refs.sha256 lab/w-app-design/side-by-side.sha256
lab/w-judge-scroll/refs.sha256 lab/w-app-visual-2/refs.sha256`.

## Goal and done-when
1. Read the round 5 verdicts per aspect and the references they name,
   by eye, and write `lab/w-app-design-6/plan.md`: for home, plan and
   figures, what the best reference does that ours does not, and the
   bold change you will make for each low aspect (imagery, layout,
   aesthetics, originality first).
2. Make those changes in `apps/web` through the tokens and components,
   inside the fixed logo and palette (4if, `app-brand.test.ts` stays
   green). Imagery: our own generated pictures through
   `tools/app-art.mjs` (metered), never a rival's; picture spend cap
   USD 3.
3. Judge with the scroll set (`--scroll-set` captures, the floor judge
   given the set) against the app references, Opus seat, `--runs 3`,
   median reported. Order: home 390 first; plan 390 and figures 1440
   only after home rises by 1.0 or more over 5.78, or after two home
   attempts. Judging spend cap USD 12. Stop judging at the cap.
4. Side-by-side sheets per judged screen (ours beside the 3 closest
   references), pushed private (4mg, 4nx), `.sha256` committed; our
   own shots in `lab/w-app-design-6/after/` (JPEG).
5. Every screen judged is at or above the best reference per aspect,
   or the report names it with its median, per-aspect scores and the
   next change you would make. No claim of "beats" without the
   verdict files.
6. Existing behaviour tests still pass; English and Arabic (RTL, MSA),
   light and dark, phone 390 and desktop 1440 for each changed screen.

## Out of scope
Prices, the marketing site, payment, new functions, the judge itself
(use it as it is on the branch; if it is wrong, report it).

## Decisions made
- Bold over safe: a change that does not move the median by 0.5 is
  dropped or pushed further, not kept for polish.
- Spend: USD 12 judging, USD 3 pictures, USD 15 in all (4oc). Track it
  in `lab/w-app-design-6/live-run.md` after every paid call.

Branch: `claude/w-app-design-6`.
