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

# Unit: our logos and business kits beat nine rivals (LEDGER 4nk, 4nh)

## Why
The owner named nine to beat on logos and business kits: looka.com,
brandmark.io, brandcrowd.com (logo makers), blinq.me, hihello.com
(digital business cards), skyne.com, marrow.red, vowels.ae,
aimstyle.com (brand and design studios; vowels.ae is in the UAE).
Being merely as good is not enough (4nh).

## Do
1. `org/brand-rivals.json`: the nine, with the pages read (what they
   deliver: logo files and formats, variants, brand guide, colours and
   type, mock-ups, social kit, stationery, business cards, digital
   card features such as NFC, QR, wallet pass, contact sharing,
   lead capture, CRM sync, Arabic, prices if public, turnaround).
   Read with `node tools/web.mjs read|map|crawl` and
   `node tools/render-text.mjs`; file notes in
   `lab/w-brand-beat/rivals/`. Public facts only; sign up for nothing,
   contact no one, buy nothing. Study their shown work; copy none of
   it (4mt).
2. Capability matrix `org/brand-matrix.json`: one row per capability
   any rival offers or shows, which rivals hold it, and where we hold
   it: the packs (`skills/logo-designer`, `skills/business-kit-designer`,
   `skills/graphic-designer`) and the code (`packages/vector-kit`,
   `packages/brand-kit`, `packages/business-kit`, `packages/vectorise`).
   A row we lack is a gap.
3. Measure, not guess: run our kit flow on one realistic UAE case
   (a made-up business, no real client) and list the files it
   delivers next to what each rival delivers for its entry and top
   plan. File the table. Paid calls: Claude only; pictures only within
   the job's existing image cap. If a cap would be passed, stop that
   part and report it.
4. Close gaps in code and packs where it can be done in owned files
   (pack sections, kit outputs such as file formats, variants,
   mock-ups, a digital card page with QR and vCard). Each gap you
   cannot close stays in the matrix with the reason and the unit that
   would close it.
5. Test `tools/brand-rivals.test.mjs`: fails when a matrix row held by
   a rival has no holder of ours and no open gap entry, when a rival
   is dropped, or when the measured table is older than 30 days.
6. Map 4nk as enforced (or partial with open gaps) in
   `org/ledger-map/4lc-4mx.json` and update `org/ledger-debt.json`.

## Out of scope
floor-guide files, packages/site-shaders, packages/domain-connect,
seo and ai-search files (worker w-seo-beat), rules-unit files.

## Done when
Matrix and measurements filed, every closable gap closed, the test
fails on planted faults, checks pass. Report the scorecard: where we
beat each rival, where we do not yet, and what closes it.
