ROLE: WORKER

# W-REACH-WEB-ASSEMBLE (R2): the website maker places real blocks

Read `docs/briefs/attachments/lean-rules.md` and
`docs/briefs/attachments/cap-reach.md` first. R1 made
org/web-blocks.json: every web block with its props schema, budget,
fallback. Today the website order's maker
(tools/lib/website-build-maker.mjs) answers with one static HTML file
and "no script", so no block can reach a client's site.

Decided (lead): the model never writes script. It places a mount:
`<div data-mf-block="<id>" data-mf-props='<json>'>` holding the
block's no-script fallback HTML. Our own code does the rest.

Do:
1. Maker task: the SYSTEM text allows mounts by catalogue id and keeps
   "no script". The catalogue summary reaches the maker the way the
   rest of its knowledge does; if that needs org/knowledge-*.json, do
   not edit them (R4 does): a test passes the summary in directly and
   your report names what R4 must add.
2. tools/lib/web-assemble.mjs: takes the made HTML, finds every mount,
   refuses in words an unknown id, props that fail the schema, a mount
   with no fallback content, or a page over the total budget. It then
   bundles ONE runtime with esbuild from our own workspace packages
   (only the blocks the page uses, no CDN, no external request at run
   time), writes it beside the page, and adds one script tag with a
   hash in a Content-Security-Policy meta. Reduced motion and no-script
   both leave the fallback readable.
3. pageFaults keeps refusing a script the MODEL wrote (check before
   assembly); a new assembledFaults checks the assembled page: only
   our script, its hash matches, size within budget.
4. Wire it in after the build step, before the technical layer
   (SEO/GEO) and buildDoc, so the filed page is the assembled one.
5. Tests: mount parsing, each refusal, bundle holds only used blocks,
   CSP hash matches, model script still refused, deterministic output.
6. Live proof (4kg): a real website order through the coded flow
   (tools/lib/website-order-port.mjs), model steps on the session (no
   API key, 4us), for one UAE stand-in business; picture steps may use
   the stand-ins the code allows, say so. The page must use at least
   three blocks of different kinds. In headless Chromium at 390 and
   1440 px: no console error, every block mounted, frames painted,
   reduced-motion and no-script screenshots readable, total gzip size.
   File in lab/reach/web-assemble/ and docs/verification/
   w-reach-web-assemble.txt. Judge no look yourself (4tr).

Out of scope: block code (unless a test proves a bug: fix at the
cause and name it), org/knowledge-*.json, org/rival-gaps, LEDGER.md,
HANDOVER.md.

Checks: `node --test tools/website*.test.mjs tools/web-assemble*.test.mjs`,
site-runtime tests, `node tools/check-lines.mjs`, `node tools/pool.mjs
ingest-check`, `node tools/gen-web-blocks.mjs --check`. No fal spend.

Branch: claude/w-reach-web-assemble, from
origin/claude/magical-wright-yhgtbn (after R1 merged). Push there
only; no pull request. Time limit 150 minutes. Report: files, tests
before and after, the live order's numbers, what R4 must add, spend.
