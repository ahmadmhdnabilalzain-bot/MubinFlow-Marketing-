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
# Unit: w-library-mcp

Goal: close the HorizonX gaps "natural-language-retrieval" and "agent
interface": HorizonX offers an MCP server with nine tools (get_quota,
browse_catalogue, search_components, get_component, export_component,
search_library, get_library_item, download_library_item,
get_design_md). We have none. Build our own MCP server over our own
library so any agent (ours or a client's) can browse, search,
inspect and export our effects, sections, design systems and sounds.

Done when:
1. New package `packages/library-mcp` (exports start with marketing):
   a stdio MCP server (official `@modelcontextprotocol/sdk`; list the
   version) with tools covering the same jobs as the nine above,
   named in our own words, over our own assets only: effects and
   presets (`packages/site-shaders`), design systems / DESIGN.md
   (`packages/brand-kit`), skills/web-library, and any sound library
   present in the repo.
2. Search ranks by a brief (brand, stack, mood, quality) with a plain
   scoring function you can test; no paid model calls.
3. Export returns html (and react/svelte when
   `marketingExportEffect` offers them; another unit is adding those
   now, so feature-detect).
4. Tests: each tool with a realistic call; search ranking cases;
   unknown ids refused cleanly.
5. Live run: start the server and drive it with the MCP SDK client
   through all tools; transcript in `lab/w-library-mcp/`.

In scope: `packages/library-mcp/**`, workspace entries and lockfile.
Out of scope: editing other packages (read only).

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
