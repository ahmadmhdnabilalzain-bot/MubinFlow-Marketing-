ROLE: WORKER

# W-REACH-POOL (R4): the catalogues enter each service's pool

Read `docs/briefs/attachments/lean-rules.md` and
`docs/briefs/attachments/cap-reach.md` first. Two generated
catalogues now exist: org/web-blocks.json with skills/web-blocks/
(web) and skills/studio-catalogue/ (video). The maker, the reviewer
and the judge of an order must read the same list (4vc), and the
cached prefix must stay stable (4vb). New knowledge enters only
through the single knowledge lane (4uv).

Do:
1. Read the reports of R2 and R3 (docs/verification/
   w-reach-web-assemble.txt and w-reach-social-video.txt): each names
   what its maker needs from the pool.
2. Through the lane: `node tools/pool.mjs search` first, then
   `ingest ... --dry-run`, live ingest only when the dry run adds no
   finding. The website service's pool carries the web-blocks summary
   (ids, one-line what, props names, budget, rtl), not the whole
   schema; social-content and social-campaigns carry the studio
   catalogue summary for reel and story makers. The generators stay
   the source: a rebuild after a new block changes the pool through
   the same lane, and `npm run check` fails if the pool's copy is
   stale.
3. Prove the door packs it: for a website job and a social job, the
   system text of the maker call (tools/lib/model-door.mjs
   withKnowledge) contains the summary, the reviewer's and judge's
   calls carry the identical segment (same sha), and the cache test
   (W-CACHE, docs/verification/w-cache-run.txt) still holds: the
   prefix of two orders of a service is byte-identical.
4. cm-b-know (docs/references/website/cm-b-know.md) wrote recipes
   2.16 (alpha) and 2.17 (hls) from the map before those blocks
   merged: rewrite both against the merged code through the lane, and
   check every recipe's mount name and props against
   org/web-blocks.json (a test fails on a recipe naming a mount or
   prop the catalogue does not hold).
5. Audit: `node tools/pool.mjs audit --full` stays at 0 on every
   check.

Out of scope: maker code, block or family code, org/rival-gaps,
LEDGER.md, HANDOVER.md.

Checks: `node --test tools/pool*.test.mjs tools/knowledge*.test.mjs
tools/model-door*.test.mjs`, `node tools/pool.mjs ingest-check`, the
audit, `node tools/check-lines.mjs`. Live proof (4kg): one website and
one social maker call on the session with the new pool, recording the
call's cache read and write counts. No fal spend.

Branch: claude/w-reach-pool, from origin/claude/magical-wright-yhgtbn
(after R1, R2 and R3 merged). Push there only; no pull request. Time
limit 120 minutes. Report: segments changed with sizes in tokens,
shas, audit result, cache numbers, spend.

## Lead addendum (00:55Z, after R2's report)

- The website segment lists only placeable blocks. It comes from the
  same source as `summaryOf()` in tools/lib/web-assemble.mjs: id, what,
  props with defaults. Generate it in `npm run gen`, so a block that
  gains an adapter later (units R2B-*) appears through the lane with no
  hand edit.
- Leave shader-aurora out. Owner ban 4se (docs/standards/ui-bans-2.md
  line 103, "aurora backgrounds as filler") forbids it. Add a test
  that fails if any banned block id reaches a pool segment.
  particle-form is allowed only with a shape prop, so the particles
  form the brand's mark or the content, never a field (ban at line
  112). Put that rule in the segment beside the block.
- Put the placing rule in the segment: "place a block as a div with
  data-mf-block and data-mf-props, its fallback inside, files only
  from the order's list".
- In scope now: tools/lib/website-build-maker.mjs `deps.blocks` is
  fed from the pool segment, not from `summaryOf()` directly, so the
  maker, the reviewer and the judge read one list (4vc).
- Council seats now carry the door text in their system prompt
  (FIX-COUNCIL-PAGES). Your sha proof covers that path too.
