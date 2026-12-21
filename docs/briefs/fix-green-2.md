ROLE: WORKER

# FIX-GREEN-2: the tools suite and the typecheck go green

Read `docs/briefs/attachments/lean-rules.md` first. For each item,
write a test that fails before the fix and passes after it, or use
the failing test that already exists. File the results in
docs/verification/fix-green-2.txt.

1. tools/arabic-bypass.test.mjs fails because these files hold Arabic
   that the gate does not know: org/web-blocks.json,
   tools/lib/social-film-cases.mjs, and any others the test lists.
   Each one either moves its client text into org/client-arabic/
   (gated, read through org/client-arabic/lines.ts) or gets a rule in
   tools/lib/arabic-scope.mjs with its reason. Sample and test cases
   are scope rules. Client text goes to the store. org/web-blocks.json
   is generated, so fix its generator, not the file.
2. tools/gen-loop-scan.test.mjs: six call sites make a generation call
   outside generate(): depth-relight/live/run.ts, host-prod
   model-ask.ts, media-gen dialogue-shot.ts and dub-relip.ts,
   tools/lib/door-ab-run.mjs and social-people.mjs. runner-wiring.ts is
   also flagged as a route that does not call generate(). generate() is
   the one path that meters spend, applies the door and keeps caching.
   Route each product call through it. A live proof or lab script may
   instead go into the right list in org/gen-loop.json, with its
   reason. Do not add a product path to a list.
3. tools/gen-models.test.mjs: org/pool-baseline.json names the files
   samples-cinema-kling-2.md and -3.md. Removed models (4pa, 4pc) must
   not be offered to agents. Read those knowledge files. If they teach
   agents to use the removed model, report that. Do not edit skills/:
   the pool is owned elsewhere, and the lead will route it. If they
   only describe reference films made with it, the baseline is not a
   generation path, so narrow the test's scope to generation paths,
   with a test that a real generation path naming the model still
   fails.
4. Typecheck: `pnpm -r --no-bail typecheck` fails in site-runtime
   tests/web-b-alpha-review.test.ts (lines 51 and 58) and video-tools
   tests/run-refusal.test.ts (lines 23 and 25, exactOptionalPropertyTypes).
   Fix the tests' types, not the compiler options.
5. `npm run arabic` reports two spelling findings in
   org/client-arabic/ar.json: site-words.loader-busy and
   platforms.ads. Correct the words to the dictionary's form, then run
   `npm run arabic` again and get 0 findings.

Scope: the files these items name, their tests, org/gen-loop.json and
tools/lib/arabic-scope.mjs. Not in scope: skills/, LEDGER.md,
HANDOVER.md, org/rival-gaps.

Checks: `node --test tools/arabic-bypass.test.mjs
tools/gen-loop-scan.test.mjs tools/gen-models.test.mjs`,
`pnpm -r --no-bail typecheck`, `npm run arabic`, the vitest suites of
the packages you touch, and `node tools/check-lines.mjs`. No spend.

Merge origin/claude/magical-wright-yhgtbn first and again before you
push. Branch claude/fix-green-2. Push there only. Open no pull
request. Time limit: 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message, giving each item
with its test and result.
