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
# Unit: w-component-library

Context: LEDGER 4oa. HorizonX study part a (`lab/w-hx-a/README.md`,
`org/horizonx-catalogue/a.json`) lists what HorizonX offers; read the
rows of your family there (pictures are held privately; add_repo
`ahmadmhdnabilalzain-bot/MubinFlow-References` read-only if you need to
look at them; if refused, work from the rows). Study, never copy: no
rival code, shader source, model, sound or picture enters our work.
Everything you make is ours, original, and carries a licence file
(our own, CC0-style for client use) and a README. Every item has a
cover picture and a 12 second loop (or audio preview) made by our own
tools, checked by eye before you call it done, in the MubinFlow
palette by default where colour applies.
Goal: HorizonX documents 113 React components in light and dark, each
with a semantic data table and reduced-motion behaviour. Build ours:
at least 40 original React components for marketing sites (heroes,
navs, pricing, testimonials, feature grids, forms, footers, galleries,
counters, timelines, FAQ, CTA, cards and so on), en and ar (MSA, right
to left), light and dark, built on the MubinFlow tokens by default but
themeable from a brand's DESIGN.md tokens (packages/brand-kit, read
only).

Done when: new package `packages/ui-library` (exports start with
marketing), each component with props documented, a semantic table of
its parts, keyboard and screen-reader behaviour, reduced motion, 44px
targets; tests per component (render en/ar, light/dark, axe-style
checks with an existing dependency if present, else role/name
assertions); a Playwright gallery page and pictures at 390 and 1440 in
`lab/w-component-library/` (ours, small webp). A catalogue JSON.
In scope: `packages/ui-library/**`, `lab/w-component-library/`,
workspace and lockfile entries.
Out of scope: apps/web and every other package (read only).

## Shared rules for this wave

- Paid model spend in this unit: none. Do not call a paid model, judge
  or image generator. Build, test in a browser, and leave the paid
  judging to the lead.
- Do not edit `org/horizonx-matrix.json`, `org/ledger-debt.json`,
  `org/ledger-map/`, `LEDGER.md` or `HANDOVER.md`: put the row change
  you want in your report and the lead makes it.
- No rival picture, recording or code is ever committed (LEDGER 4mg).
  Rival media is read from the private references clone only.
- Five other units run beside you. Stay inside your file set; a file
  you need outside it is a stop-and-report.