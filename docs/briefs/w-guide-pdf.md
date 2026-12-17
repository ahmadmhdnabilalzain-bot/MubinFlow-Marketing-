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

Time limit: 4 hours.

# Unit: client-ready domain guides as PDFs (LEDGER 4ne, 4nf)

## Why
Clients get a printable guide that shows how to point their domain at
our host. The owner wants it clear enough for the least technical
client (4nf), and it must show none of our own details (4ne).

## In
- `packages/domain-connect/screens/*.png` and `NOTES.md`: real screens
  from our own accounts (Cloudflare 3, GoDaddy 4, Tasjeel 5). They
  show our domains mubinflow.ae, quotesdone.com, quotesdone.ae,
  mubinflow.pages.dev, a renewal date and our DNS records.
- Guides: `packages/domain-connect/src/guide-*.ts`, render in
  `guide-render.ts`, screens manifest via
  `node --import tsx tools/domain-connect.mjs screens`.

## Do
1. Masking (4ne). `org/guide-private.json` lists our details (the
   domains above, plus "quotesdone", "mubinflow"). `screens/masks.json`
   lists, per screen, boxes to cover and the text drawn in their place
   (domain -> "yourdomain.ae", date -> blank, our record rows ->
   cover, or crop). A tool command `domain-connect.mjs mask` writes
   masked PNGs to `screens/masked/` (use the pre-installed Playwright
   Chromium and a canvas; no new native deps). Keep the original
   PNGs where they are (owner: do not remove them); guides and PDFs
   use only the masked copies. Tests fail when: a
   screen has no mask entry; a guide string or rendered HTML contains
   a term from guide-private.json; a guide uses an unmasked file.
   Live proof: ask Claude (Haiku 5.5 is fine, simple reading) to list
   every domain name and date it sees in each masked PNG; file the
   answers; none may be ours.
2. Plain guide (4nf). Rewrite every step of cloudflare, godaddy and
   tasjeel (English and Arabic, Arabic MSA through the existing Arabic
   record gate) so: one action per step; sentences at most 15 words;
   the button or field named in quotes exactly as the screen shows
   it (take wording from NOTES.md "Differences"); no term like DNS,
   A record, TTL without a one-line plain meaning the first time;
   what the client should see after the step. Each step that has a
   screen shows it, with a red box or arrow on the thing to click
   (drawn in the mask/annotate step, not by hand). Add
   `guide-plain-check.ts` with a test that fails on a step over the
   limits, two actions in one step, an unexplained term, or a step
   missing its screen when one exists. Steps with no screen (skipped
   in NOTES.md) stay text-only.
3. PDFs. Render each guide (cloudflare, godaddy, tasjeel; English and
   Arabic) to PDF with Chromium print, into
   `lab/w-guide-pdf/pdf/`. Keep the existing look of guide-render.ts;
   add no new brand claims.
4. Live check of clarity: give each English PDF's text and pictures
   to Claude Sonnet 5.5 playing a client who has never touched DNS;
   ask it to walk each step and list every point where it would have
   to guess. Fix and re-run until it lists none. File both rounds.
5. Move 4ne and 4nf to enforced in `org/ledger-map/4lc-4mx.json`
   (evidence: your test files) and drop them from
   `org/ledger-debt.json`.

## Out of scope
Namecheap, aeserver and tasjeel-cpanel get no new screens (none were
captured); keep their text guides, apply the plain rules only if time
allows. Do not touch floor-guide, council or runner files.

## Done when
Masked screens only; the PDFs exist in lab and pass the novice walk;
the tests above fail on planted faults; all checks pass.
