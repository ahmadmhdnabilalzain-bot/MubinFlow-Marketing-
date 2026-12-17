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

# Unit: w-hx-<part> (HorizonX full study, one of four parts)

## Why
The owner: "for horizonx its not just pictures. those guys have many
things". Our HorizonX study so far covers about ten pieces from /tools
and the home gallery, judged as stills. The site map shows 748
/explore items, 111 /collections, and family pages: tools, textures,
shaders, mockups, image-effects, orbs-studio, sounds, icons, logos,
game-assets, cursors and pointer effects, templates, sections,
components, design systems, dashboards, UI kits, 3D website designs,
the MCP (9 pages), docs, figma-plugin, download, resources, compare,
pricing and 8 language versions. HorizonX is a floor (LEDGER 4ns,
4nt): we must hold or beat every kind of thing it offers, not only its
pictures.

Owner rule 4oa: the lead must confirm to the owner that our agents can
do anything HorizonX claims to do, however complex and advanced the
designs are. Leave nothing out because it is hard.

## Parts (your start message names yours; file sets never overlap)
The site map is capped; use the sitemap index instead:
`https://horizonx.so/sitemap.xml` lists sub-sitemaps (counts on 17 Dec):
- part a: sitemap-products-sounds.xml (4853).
- part b: sitemap-products-code.xml (476), -ui-ux (163),
  -design-systems (31), -vibe-coding (16).
- part d: sitemap-editors.xml (456), sitemap-tools.xml (397): the live
  editors, their controls, ranges and exports.
- part c: everything else: -3d-models (520), -3d-environments (33),
  -game-assets (121), -assets (65), -branding (16), -icons (12),
  icon-topics (20), collections (110), static (84), blog (99),
  community (46), locales (59), categories (6), the /mcp and /docs
  agent interface (tools, inputs, outputs), figma-plugin, download
  formats, pricing and licence terms, and every claim the site makes
  about what it or its agent interface can do (home, what-is-horizonx,
  about-us, faqs, compare, mcp, docs, vibecoding): one row per claim,
  family `claim`, with the quoted words, the page, and our holder or
  gap. Part c owns `org/horizonx-catalogue/sitemap.json` (every URL of
  every sub-sitemap) and the test in step 5.
Rows for every URL are made by script; for sounds, the capture is the
preview audio plus its measured length, loudness and character.

## Do
1. For every URL in your part: read it (`node tools/web.mjs read` or
   `tools/render-text.mjs`), and record one row: url, family (one of
   template, section, component, design-system, dashboard, ui-kit,
   3d-site, texture, shader, mockup, image-effect, cursor, orb, sound,
   icon, logo, game-asset, tool-editor, agent-interface, docs, other),
   what it is, what it does on load, scroll, hover, click and drag,
   its controls and ranges if it has an editor, export formats and
   stacks, licence terms shown, price tier shown (free or paid).
2. Capture what the eye and ear get: `node --import tsx
   tools/capture.mjs <url> --out <dir> --video` (desktop and phone,
   recording for anything that moves; for hover or cursor effects use
   the interaction probe the capture tools offer). Run 4 captures at
   once. Public pages only: no sign-in, no paywall, never get round a
   bot check; a refused page is recorded as not seen with the reason.
3. Every rival picture and recording goes to the private references
   repository only (LEDGER 4mg, 4nx): keep the files on disk at their
   public-tree paths under `lab/w-hx-<part>/shots/`, git-ignored, list
   them in `lab/w-hx-<part>/shots.sha256`, push with `node
   tools/references.mjs push lab/w-hx-<part>/shots.sha256`, verify with
   a pull. Nothing but the .sha256 list is committed.
4. Write `org/horizonx-catalogue/<part>.json` (array, indent 1): each
   row as in step 1 plus `capture` (paths, or notSeen with reason) and
   `ours`: the file(s) in this repository that hold the same kind of
   thing, or `gap: { reason, unit }` where nothing holds it yet. Do
   not claim we hold it unless a file really does it; read the file.
5. Part c only: also write `tools/horizonx-catalogue.test.mjs`: it
   reads the three part files, fails if any /explore or family URL in
   the site map snapshot (`org/horizonx-catalogue/sitemap.json`, which
   you write from the map) has no row, if a row has neither `ours` nor
   `gap`, or if a held `ours` file does not exist. Plant each fault,
   see it fail. Parts a, b and d: do not write this test; part c owns it.
6. Summary in `lab/w-hx-<part>/README.md`: counts per family, held vs
   gap, the strongest 10 things in your part that we do not have, and
   for each the kind of unit that would close it.

## Out of scope
Building any of the gaps (the lead fans those out next). Judging with a
model (no spend on judges in this unit). Editing org/horizonx-matrix.json
or org/effects-*.json.

## Spend
None beyond capture compute. No paid model calls.

## Done when
Every URL in your part has a row and a capture or a not-seen reason,
the private push verifies, checks pass, and the summary is written.
