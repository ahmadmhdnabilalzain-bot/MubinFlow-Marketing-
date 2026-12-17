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

# Unit: picture audit of everything a client sees (LEDGER 4ns, 4nh)

## Why
We are a marketing agency: our own visuals are the proof of our work.
The owner found our sample card page cheap. Before more is built, we
need to see every client-facing output as a picture and know which
ones fall below the rivals the owner named (brand, social, SEO and
web design rivals in `org/*-rivals.json`).

## Do
1. List every client-facing output the code renders: the site pages,
   order and chat pages, proposals, reports, brand guide, business
   kit files, social post and story templates, guides, invoices,
   emails, help widget. Find them in `packages/` and `apps/` (search
   for HTML, PDF and image renderers).
2. Render each one for a made-up UAE business (no real client) and
   capture it as a picture (phone and desktop where it applies) into
   `lab/w-visual-audit/shots/` as WebP or JPEG, at most about 400 KB.
   No paid image calls; use existing test fixtures and sample assets.
3. `lab/w-visual-audit/audit.md`: one row per output: picture path,
   the closest rival reference, and a grade from A (premium, at or
   above the best rival) to D (looks cheap), with the reasons seen in
   the picture: type, spacing, imagery, colour, hierarchy, polish.
   Be blunt. This file is for the lead and is not pushed: keep it in
   the lab folder but add the folder's `audit.md` to `.gitignore`, and
   send its full text to the lead in the report.
4. Push only the pictures and a short `lab/w-visual-audit/README.md`
   listing what was rendered and how to re-render it.

Out of scope: fixing any output (later units will, from this audit).
