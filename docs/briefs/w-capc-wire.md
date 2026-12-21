ROLE: WORKER

# W-CAPC-WIRE: the new web effects become placeable

Read `docs/briefs/attachments/lean-rules.md` and
`docs/briefs/attachments/cap-reach.md` first. The capc units built
19 effects in packages/site-runtime/src/fx/ (one folder each; see
docs/verification/capc-*.txt). None is in the block catalogue
(org/web-blocks.json), so the website maker cannot place them. The
owner's rule (4vy) is that a gap closes only when an order can reach
the capability: build first, test, and judge only when all is merged
and green.

For every folder in packages/site-runtime/src/fx/:
1. A catalogue descriptor (id, props schema, files, fallback, reduced
   motion), listed so that tools/gen-web-blocks.mjs collects it, in
   the shape of packages/site-runtime/src/web-b/catalogue.ts.
2. An adapter in tools/lib/web-runtime/fx/ with one line in
   tools/lib/web-runtime/registry.mjs, and a HINTS line if the maker
   needs one. Keep the runtime's CSP and integrity model: one bundle,
   its sha256 in script-src. Reduced motion holds a still frame; with
   scripts off the fallback text shows.
3. Tests: mounts from data-mf-block and data-mf-props; a bad prop is
   refused in words; a file not on the order's list is refused; the
   client's own text is used, never sample text.
4. Check each effect against docs/standards/ui-bans-2.md. A banned
   effect stays out of the catalogue, with a test that fails if it
   reaches a pool segment. List any clash; do not change the bans.
5. Any Arabic text in these files must pass the Arabic gate:
   `node --test tools/arabic-bypass.test.mjs` passes for fx/ files.
6. If library-mcp lists effects (packages/library-mcp/src/
   effect-meta.ts), add the new ones there too.

Then run `npm run gen` (or `node tools/gen-web-blocks.mjs` and
`node tools/build-pool.mjs`) so org/web-blocks.json, skills/
web-blocks and the website pool segment carry them. Check
`node tools/build-pool.mjs --check` and `node tools/pool.mjs
ingest-check`.

Live proof: Chromium at 390 and 1440 wide, every new block mounted,
frames drawn, no console errors. Then one stand-in UAE order through
the flow's own build step (the path of tools/web-assemble-live.mjs)
in which the maker places at least five of the new blocks. Spend at
most USD 5. File it in docs/verification/w-capc-wire.txt. The
webcam effect never opens a camera without an explicit visitor
action; if it cannot meet that on a client page, say so.

Out of scope: org/rival-gaps (the lead closes rows), LEDGER.md,
HANDOVER.md, the effects' own behaviour beyond a bug fix. Workers
never call a visual good (4tr).

Checks: `node --test tools/web-assemble*.test.mjs
tools/website*.test.mjs tools/arabic-bypass.test.mjs`, site-runtime
vitest and tsc, `node tools/check-lines.mjs`.

Branch: claude/w-capc-wire from origin/claude/magical-wright-yhgtbn;
merge it again before you push. Push there only. No pull request,
no sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: blocks added,
any refused with the reason, test counts, the live order's spend.
