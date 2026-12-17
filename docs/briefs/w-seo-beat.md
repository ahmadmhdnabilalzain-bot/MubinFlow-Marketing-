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

# Unit: our search work beats the five rivals (LEDGER 4nj, 4nh)

## Why
The owner named five search agencies to beat on SEO, GEO (being named
in AI answers) and the rest: seosherpa.com, ayrank.com,
digitalgravity.ae, seotechexperts.ae, mutant.ae. Being merely as
good is not enough (4nh).

## Do
1. `org/seo-rivals.json`: the five, with the pages read (services,
   method, case studies, pricing if public). Read them with
   `node tools/web.mjs read|map|crawl`; file notes in
   `lab/w-seo-beat/rivals/`. Public facts only; no contact with them.
2. Capability matrix `org/seo-matrix.json`: one row per capability
   any rival offers or shows (technical audit, schema, local and
   map listings, Arabic and English keyword work, content, links and
   digital PR, GEO and AI-answer visibility, reporting, speed, etc.),
   with which rival has it, and where we hold it: the pack
   (`skills/seo-specialist`, `skills/ai-search`) and the code
   (`packages/ai-visibility`, site tools). A row we lack is a gap.
3. Measure, not guess: run our tools on each rival's own site and on
   mubinflow.ae (speed and Core Web Vitals, schema, crawlability,
   llms.txt and AI-crawler rules, Arabic pages, hreflang). File the
   table. For AI-answer visibility use `packages/ai-visibility` on a
   small UAE query set (10 queries, English and Arabic); Gemini is
   allowed only for this, inside the job's existing Gemini cap. If
   the cap would be passed, stop that part and report it.
4. Close gaps in code and packs: build what a rival has and we lack,
   where it can be built in owned files (pack sections, ai-visibility
   checks, site tool checks). Each gap you cannot close stays in the
   matrix with the reason and the unit that would close it.
5. Test `tools/seo-rivals.test.mjs`: fails when a matrix row held by
   a rival has no holder of ours and no open gap entry, when a rival
   is dropped, or when a measured table is older than 30 days.
6. Map 4nj as enforced (or partial with open gaps) in
   `org/ledger-map/4lc-4mx.json` and update `org/ledger-debt.json`.

## Out of scope
floor-guide files, packages/site-shaders, packages/domain-connect,
rules-unit files. Do not change mubinflow.ae itself.

## Done when
Matrix and measurements filed, every closable gap closed, the test
fails on planted faults, checks pass. Report the scorecard: where we
beat each rival, where we do not yet, and what closes it.
