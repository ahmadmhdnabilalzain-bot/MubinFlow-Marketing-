ROLE: WORKER

Standards: docs/standards/judge-standards.md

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
# Unit: w-ui-floor (the component library, raised to the references)

## Why
`packages/ui-library` (48 components, merged 75a711d35) works but the
lead judged its look as wireframe level. LEDGER 4nt: nothing below
the references reaches a client, and every website page is built from
these components. The owner wants no provider better than us (4ng).

## Goal and done-when
1. References: capture the public showcase pages of the best
   component libraries (at least shadcn/ui, Radix Themes, Aceternity
   UI, Magic UI, Tailwind UI's public previews, Untitled UI, HeroUI)
   with `tools/capture.mjs`, phone 390 and desktop 1440, light and
   dark. Never get round a bot check or a sign-in. Push the media to
   the private references repo (`node tools/references.mjs push`,
   then pull to verify; LEDGER 4mg, 4nx); commit only `.sha256` lists.
   Register them in `org/visual-evidence.json` under a `ui-component`
   kind (add the kind to the floor with a test if missing).
2. Group the 48 components into the families the references show
   (buttons and inputs, navigation, cards and lists, overlays,
   data display, pricing and forms). For each family, look at ours
   beside the three closest references by eye and write
   `lab/w-ui-floor/plan.md`: what they do that ours does not.
3. Rebuild the look of each family inside the fixed palette and
   wordmark (LEDGER 4if; `docs/briefs/site-v3-client/palette.css`),
   English and Arabic (RTL, MSA), light and dark. Behaviour and its
   tests stay; the pricing component stays period-based, no monthly
   or yearly toggle (4nr).
4. Judge each family's gallery page with the floor judge
   (`node --import tsx tools/floor-all.mjs --kind ui-component ...`,
   Opus seat, `--runs 3`, median). Claude judging has no money cap
   (LEDGER 4nd, 4of); report the spend. Repeat until each family is
   at or above the best reference per aspect, or after five rounds
   name it with its scores and the next change.

## In scope
`packages/ui-library/`, the `ui-component` kind in the floor tools and
its test, its rows in `org/visual-evidence.json`, `lab/w-ui-floor/`.

## Out of scope
`apps/web`, `apps/site`, `packages/site-shaders`, `LEDGER.md`,
`HANDOVER.md`, `org/ledger-*`. Effects workers run beside you.

## Checks
`pnpm install --frozen-lockfile`, `npx vitest run` in
packages/ui-library, `pnpm -r typecheck`, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `node tools/check-lines.mjs`.
Live run in `lab/w-ui-floor/live-run.md`. Report: commit, per family
the median and per-aspect scores, spend, what is left. Time limit 8
hours. Branch: `claude/w-ui-floor`.
