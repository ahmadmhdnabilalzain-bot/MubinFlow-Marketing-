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

# Unit: visual evidence gate for every rival study (LEDGER 4ns)

## Why
The owner called our sample card page "extremely cheap" and said we do
not check the references. True: the brand, social and SEO rival
studies (`org/brand-rivals.json`, `org/social-rivals.json`,
`org/seo-rivals.json`, `org/category-rivals.json`) read the rivals as
text only. No rival visual was captured. Rule 4ns: visuals come first
and weigh most; no design "beat" claim without a side-by-side picture.

## Do
1. Capture every rival in those four files, plus the references in
   `docs/history/chat-owner-horizonx-blueprint.md`, with
   `node --import tsx tools/capture.mjs <url> --out <dir>`: home and
   one page of shown work (portfolio, sample card, case study), phone
   and desktop. Store pictures under `lab/w-visual-evidence/shots/`
   as compressed WebP or JPEG, at most about 400 KB each. A site that
   blocks capture (bot check) is marked `notSeen` with the reason;
   never get round a bot check.
2. `org/visual-evidence.json`: one entry per rival id: captured pages,
   picture paths, date, and 3 to 6 short notes on what makes it look
   good (layout, type, imagery, colour, motion), written by you from
   the pictures. Notes on their weaknesses stay out of pushed files.
3. A check in `tools/` with a test, run by `npm run check`:
   - every rival id in the four rival files has an entry in
     `org/visual-evidence.json`, either with pictures that exist on
     disk or marked `notSeen`;
   - any matrix row in `org/*-matrix.json` whose capability is about
     looks (design, visual, layout, card page, portfolio, imagery;
     add a `visual: true` flag to those rows) cannot be marked held,
     matched or beaten unless it names a side-by-side picture path
     that exists and a `leadReviewed` date;
   - a `notSeen` rival can never be scored as beaten.
   Plant each fault, see it fail, remove it, see it pass.
4. Add the ledger map row for 4ns in `org/ledger-map/4lc-4mx.json`
   pointing at the test.
5. Live run: run the check on the real repo and file the output.

Out of scope: changing any product page or card design.
