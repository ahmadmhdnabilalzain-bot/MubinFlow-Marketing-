ROLE: WORKER

# FIX-GREEN-3: five rules tests red after the night merges

Read `docs/briefs/attachments/lean-rules.md` first. Each item is a
rules test in tools/rules-*.test.mjs. Fix the cause in code or data;
never weaken a test. If a test is wrong, stop and report why.

1. 4ve (tools/rules-4ve.test.mjs): the owner ruled under LEDGER 4vw
   (verbatim: "let Fable finish the pool thing, and then once that is
   done fully, let Fable audit the whole code"). Two more briefs are
   therefore allowed that model: docs/briefs/w-fable-pool.md and
   w-fable-audit.md.
   Make the test allow exactly the briefs that cite 4ve or 4vw, as a
   listed set; any other brief that puts a worker on Fable still fails.
2. 4dd: zips/demo-bakery-*/...zip are tracked (added by FIX-INTEG-2,
   3b33f74b6). Find what writes them, make it write to a temporary
   folder or a git-ignored path, and git rm the tracked ones.
3. 4eh: packages/site-runtime/src/fx/cursor-image/client-images.ts
   "reaches a template or asset subscription". The pictures must come
   from the order's own files or the generation loop, never a paid
   template or stock service. Fix the code, not the test.
4. 4fq: skills/logo-designer/frameworks/bilingual-lockup-small.md has
   one mention of another country (UAE only). Remove it, keeping the
   page's meaning. It is a pool file: change it through `node
   tools/pool.mjs ingest <file> --service logo-and-identity --segment
   craft` (see `node tools/pool.mjs` for usage) and show ingest-check.
5. 4md: tools/lib/arabic-tools-tier.mjs sends a paid call outside the
   gateway. Route it through the metered gateway as other paid calls
   do, so the spend is recorded.

Checks: `node --test tools/rules-*.test.mjs` with 0 failures,
`node tools/check-lines.mjs`, `node tools/pool.mjs ingest-check`,
`node tools/build-pool.mjs --check`. Live proof for item 5: one real
call through the gateway with its spend line (cap USD 0.50).

Out of scope: LEDGER.md, HANDOVER.md, org/rival-gaps.
Branch: claude/fix-green-3 from origin/claude/magical-wright-yhgtbn;
merge it again before you push. Push there only; no pull request;
no sub-sessions. Time limit 60 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: each item and
its test output.
