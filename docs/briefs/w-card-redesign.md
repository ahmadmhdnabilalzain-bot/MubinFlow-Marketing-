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

# Unit: the digital business card page beats blinq and hihello by eye (LEDGER 4ns, 4nk, 4nh)

## Why
The owner looked at our sample card page (`lab/w-brand-beat/shots/
card-en-390.png`) and called it "extremely cheap". It is a plain list
with outlined text buttons, no photo, no icons, and a huge QR code.
Rule 4ns: visuals come first. The card must look clearly better than
blinq.me and hihello.com cards, judged from pictures side by side.

## Do
1. Capture real public example cards and product pages of blinq.me
   and hihello.com (and popl.co, linktr.ee profile pages as extra
   references) with `node --import tsx tools/capture.mjs <url>
   --phone-only --out lab/w-card-redesign/rivals/`. Study what makes
   them look premium. Copy nothing (4mt, 4ng): build our own design.
2. Redesign the card page in `packages/business-kit` (the card HTML,
   labels and styles; keep the vCard, QR and Arabic logic working):
   - a cover band or brand-derived visual header and a round profile
     photo slot (with a tasteful monogram fallback);
   - icon buttons (inline SVG, no icon font) for call, email,
     WhatsApp, website, map, and social links;
   - type scale, spacing and colour derived from the client's brand
     kit, light and dark, with good contrast;
   - the QR moved behind a "Share" control or made small, not the
     centrepiece; a clear sticky "Save contact" action;
   - subtle motion only (CSS, respects reduced motion; no GSAP);
   - full Arabic mirror in MSA with correct numerals and layout.
   Base on shadcn/ui ideas where useful (4ni); no copied markup.
3. Produce side-by-side pictures (ours vs each rival, phone width,
   English and Arabic) in `lab/w-card-redesign/side-by-side/`, and two
   more sample businesses of different sectors so it is not tuned to
   one case.
4. Tests: existing business-kit tests stay green; add tests for the
   photo fallback, icon actions, the Arabic mirror and contrast.
5. Report with the picture paths first. The lead judges by eye; do
   not claim "beats" in any file: write "for lead review".

Out of scope: `org/visual-evidence.json` and its check (another
worker owns them).
