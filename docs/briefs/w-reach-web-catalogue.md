ROLE: WORKER

# W-REACH-WEB-CATALOGUE (R1): one catalogue of every web block

Read `docs/briefs/attachments/lean-rules.md` and
`docs/briefs/attachments/cap-reach.md` first. The owner's bar (4vy):
there must be no website design a leading studio can make and we
cannot. Many blocks and effects are built and merged, but no order can
reach them. This unit makes them listable and checkable; the next unit
(R2) lets the website maker place them.

Do:
1. cm-b-wire (docs/plan/cap-map/web-b.md): export every web-b block
   from packages/site-runtime/src/index.ts, one line in its README.
2. A descriptor for every web-b block (packages/site-runtime/src/
   web-b/*) and every web-a capability package (scene-sequence is
   video, leave it out; take layer-stack, shader-library looks,
   fx-distort, fx-blur-lens, effects-stylise, video-fx, depth-relight,
   particle-form, text-presets, sdf-solids, ui-motion, ui-micro,
   env-scenes, cloth-layer, mockup-screen, scene-events,
   scene-variables, embed-targets and any other package a
   docs/verification/cap-*.txt or cm-b-*.txt names as a web block).
   Each package exports `WEB_BLOCKS: WebBlockDescriptor[]` from its
   own src/index.ts. A descriptor: id (kebab, unique), package, mount
   (the exported function that mounts it on an element), what (one
   plain sentence), props (a JSON Schema object, with defaults),
   budget (gzip bytes of its runtime share, frame ms where it
   animates), reducedMotion (what it shows instead), rtl (supported or
   not, and how), fallback (the no-script HTML it needs underneath),
   needs (assets: none, picture, video, model, font). Put the
   descriptor type in packages/site-runtime/src/web-blocks.ts.
3. Generator tools/gen-web-blocks.mjs: imports every descriptor,
   writes org/web-blocks.json (sorted by id) and
   skills/web-blocks/SKILL.md plus one page a family of blocks, the way
   tools/gen-studio.mjs writes skills/studio-catalogue. `--check`
   exits 1 when the files are stale. Add `gen:web-blocks` to the root
   package.json `gen` chain and the check to `npm run check` beside
   the studio catalogue check.
4. Tests (tools/web-blocks.test.mjs and a site-runtime test): every
   web-b folder and every listed package has descriptors; ids unique;
   every props schema compiles and its defaults validate; every mount
   named exists as an export; budgets are numbers; the generator is
   deterministic.
5. Live proof (4kg): a script that, for every descriptor, mounts the
   block with its default props in headless Chromium on one test page
   and records: mounted without a console error, frames painted,
   reduced-motion result, gzip size against budget. File the table in
   docs/verification/w-reach-web-catalogue.txt. A block that fails is
   named, not hidden.

Out of scope: the website maker, the pool and org/knowledge-*.json
(R2 and R4), org/rival-gaps, LEDGER.md, HANDOVER.md. Do not change a
block's behaviour unless a test proves a bug; then fix it at the
cause and name it.

Checks: the new tests, every touched package's tests and tsc, `node
tools/check-lines.mjs`, `node tools/pool.mjs ingest-check`, `node
tools/gen-web-blocks.mjs --check`. No paid call. Judge no look (4tr).

Branch: claude/w-reach-web-catalogue, from
origin/claude/magical-wright-yhgtbn. Push there only; no pull request.
Time limit 150 minutes. Report: block count by package, the live
table's failures, test counts, spend (USD 0).
