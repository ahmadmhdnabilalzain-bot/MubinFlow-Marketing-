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

# Unit: w-app-design (the client app, art-directed to beat the best)

## Why
The owner rejected the client app's look: the screens work but read as
a stock template (plain cards, flat beige, default type, no imagery,
no depth, no motion). LEDGER 4nt: nothing visual below any reference
reaches the owner or a client. LEDGER 4ns: visuals first, and no
"beat" claim without a side-by-side the lead reviews. The functions
built in w-app-visual and w-app-visual-2 stay; this unit replaces the
look, not the behaviour.

## Goal and done-when
Every client app screen in `apps/web` (home, waiting/orders, chat,
plan empty and full, figures, piece, set-up, help widget) is
redesigned under one art direction, English and Arabic (RTL, MSA),
light and dark, phone 390 and 360 and desktop 1440, and each screen
stands beside the reference screens and is at or above them on all
15 aspects of `org/visual-evidence.json`. Done when:
1. `lab/w-app-design/direction.md`: the art direction in one page:
   type pairing (Latin and Arabic, licensed for us), colour system
   with dark form, depth and surface rules, imagery rules, icon set,
   motion rules (no GSAP; CSS or the motion library already in
   `apps/web`), density per screen. Derived from the references, not
   copied (4lc: no copying of sites).
2. Tokens and components in code (the existing design-token files of
   `apps/web`; shadcn components where they fit), so every screen
   uses them; no one-off styles.
3. References: the app reference set is (a) the rival client areas
   already captured in `lab/w-app-visual-2/refs.sha256` (pull them:
   `node tools/references.mjs pull lab/w-app-visual-2/refs.sha256`),
   and (b) best-in-class product apps for craft, captured from their
   public pages and public demo or showcase screens with
   `tools/capture.mjs` (phone and desktop): at least Linear, Stripe
   Dashboard (public docs/demo), Notion, Vercel, Mercury, Arc, Raycast
   and Framer. Never get round a bot check or a sign-in. Pictures of
   rivals and references are never committed (4mg): push them to the
   private references repo with `node tools/references.mjs push
   <list>` (4nx) and commit only the `.sha256` list.
4. Side-by-side sheets per screen (ours beside the 3 closest
   references), git-ignored under `lab/w-app-design/side-by-side/`,
   hashes listed and pushed private like 3. Our own shots go in
   `lab/w-app-design/after/` (JPEG, tracked).
5. The real floor gate: `node --import tsx tools/floor-all.mjs` on
   each screen against the app reference set (add an `app-screen`
   kind to the floor if missing, with its test), Opus seat, verdict
   files in `lab/w-app-design/floor/`. Every screen at or above the
   best reference per aspect, or named in the report with its scores
   and why. Spend cap USD 15 for judging, USD 3 for pictures.
6. Arabic: same quality as English, not a mirror of it; Arabic-Indic
   or Latin digits consistently per screen; "Need help?" and any
   English left in Arabic screens either translated through the
   existing Arabic gate (`apps/web/src/i18n/arabic-gate.ts`) or listed
   as pending there.
7. Known defects fixed: the help widget sits over the phone bottom
   nav and over content; the plan screen hides the first package card
   behind the nav; plan prices show as many decimals as the data
   (keep the data, but format for reading); long service
   explanations crowd the cards (collapse behind "what this means").

## Brand and flow (correction, lead, same day)
- Logo and palette are fixed (LEDGER 4if, 4ej): the wordmark and icon
  in `docs/briefs/site-v3-client/brand/` and the colours in
  `docs/briefs/site-v3-client/palette.css`. No other colour; a state
  colour is a tint or shade of a palette colour. The teal "M" badge
  goes. A test fails on a colour outside the palette or a header
  without the wordmark file.
- The app is designed as client zero through the coded flow (4ek,
  4lc): the art direction comes from the MubinFlow job's signed
  brand-guidelines and creative-direction (w-client-zero). If they are
  missing or do not cover the app, stop that part and report.

## Out of scope
Prices themselves (owner decision), the marketing site
(`apps/site`), payment providers, new functions. Do not touch
`org/ledger-debt.json` except your own row.

## Decisions made
- The functions and data of the screens stay; only presentation
  changes, so existing behaviour tests must still pass.
- References for craft may be any top product app, not only rivals:
  the owner wants no provider better than us (4ng family of rules).
- Imagery: our own generated pictures only, through the metered route
  (`tools/app-art.mjs`), never a rival's.

Branch: `claude/w-app-design`.
