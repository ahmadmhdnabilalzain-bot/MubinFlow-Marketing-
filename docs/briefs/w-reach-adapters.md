ROLE: WORKER

# W-REACH-ADAPTERS (R2B-<group>): every web block can be placed

Read `docs/briefs/attachments/lean-rules.md` and
`docs/briefs/attachments/cap-reach.md` first. R2 (tools/lib/
web-assemble.mjs, web-mounts.mjs, web-runtime/) made 10 of the 54
blocks in org/web-blocks.json placeable on a built page. The other 44
blocks are refused with "no adapter yet". The owner's rule (4vy) is
that a gap closes only when an order can reach the capability. A
block the maker cannot place is not closed. Read
docs/verification/w-reach-web-assemble.txt first.

Your group comes from the line in your kickoff message:

- media: the web-b blocks that need an order's model, video or image
  files (3D model viewer, video screen, alpha video, HLS, KTX2
  textures, AR, explode, shatter, portal and the like). The
  file-prop substitution is built and tested; write the adapters.
- stage: the web-a stage blocks that need a scene (scene-sequence,
  scene-events, env-scenes, sdf-solids, cloth, depth-relight and the
  like). Build the scene from the order's props and files.
- markup: the markup blocks (ui-micro-*, text-preset, ui-motion-piece,
  layer-stack and the like), filled with the client's own content and
  never with sample text. Also the bake blocks, which run at build
  time and write files the page then uses.

For each block in your group:
1. An adapter in tools/lib/web-runtime/<group>/ with one line in
   registry.mjs. Keep the runtime's CSP and integrity model: one
   bundle, its sha256 in script-src. Reduced motion holds a still
   frame, and with scripts off the fallback text shows.
2. Tests: the block mounts from data-mf-block and data-mf-props;
   a bad prop is refused in words; a file not on the order's list is
   refused.
3. A live proof in Chromium at 390 and 1440 wide, with no console
   errors, the block mounted, and frames drawn. File it in
   docs/verification/w-reach-adapters-<group>.txt.
4. One stand-in UAE order through the flow's own build step, in which
   the maker places at least three blocks from your group. Use the
   same path as tools/web-assemble-live.mjs. Spend at most USD 3.
If a block cannot be placed on a client page at all (for example
the AR block needs the device's camera permission), say so with the
reason. Do not fake it.

Bans: blocks that an owner rule forbids stay unplaceable. Check every
block against docs/standards/ui-bans-2.md and list any clash. Do not
change the bans.

Out of scope: org/knowledge-*.json and skills/ (R4 owns the pool),
org/rival-gaps, LEDGER.md, HANDOVER.md. Workers never call a visual
good (4tr).

Checks: `node --test tools/web-assemble*.test.mjs tools/website*.test.mjs`,
site-runtime vitest for the files you touch,
`node tools/check-lines.mjs`, `node tools/pool.mjs ingest-check`.

Branch: claude/w-reach-adapters-<group>, from
origin/claude/magical-wright-yhgtbn. Merge it again before you push.
Push there only. Open no pull request. Time limit: 150 minutes.
Report to session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: the
blocks made placeable, the blocks left out with the reason, the test
counts, the live numbers and the spend.
