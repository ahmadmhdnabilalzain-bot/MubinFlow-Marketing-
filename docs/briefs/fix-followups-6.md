ROLE: WORKER

# FIX-FOLLOWUPS-6: open findings from the reach and effects reviews

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Each item: a failing test first, then the fix, then the test passes.
An item you cannot prove with a test: say why in the report.

1. KTX2 and Meshopt. Lead ruling: a page that places the ktx2-model
   block may carry 'wasm-unsafe-eval' in script-src; no other page
   may. Make the page CSP builder add it only then, with a test for
   both cases, and show in Chromium that a KTX2 model really draws.
2. cloth-layer: pause drawing when off screen (IntersectionObserver)
   and recover from WebGL context loss (webglcontextlost / restored).
   A Chromium test for each.
3. `--stub` in tools/web-assemble-live.mjs (and any live script with
   the flag) must make no model call. A test that fails if a stub run
   reaches the model gateway.
4. tools/web-adapters-live.mjs stops on the unresolved bundle path
   `@dimforge/rapier3d-compat`. Make it resolve from the runtime
   install, as `three` does.
5. Bake mounts: cap the number per page (each mockup bake launches
   Chromium). Pick the cap from the measured cost, name it in code
   with the reason, and refuse past it in words.
6. hero.ts build(): dispose the stage if dress() throws.
7. capc-ui: announce() must not make a screen reader read the same
   text again; the burn effect's slow step-down must recover when
   frames are fast again. Reduced motion: follow a change made after
   mount (matchMedia change event), for every fx block that reads it.
8. typecheck: packages/site-runtime tests/web-b-alpha-review.test.ts
   lines 51 and 58 (TS2532). `pnpm -r typecheck` must exit 0 for
   site-runtime.
9. Markup page runtime size: about 417 KB raw. Find what is bundled
   but never placed (sample tables, org/client-arabic lines for
   blocks not on the page) and leave it out of a page that does not
   place them. Report the before and after sizes for the all-markup
   page and a text-preset-only page.

Done when every item is fixed with a passing test, or reported as
not provable with the reason. Run the touched suites, site-runtime
vitest for touched packages, `node tools/check-lines.mjs`, and
`node tools/build-pool.mjs --check`. No paid model call. Branch
`claude/fix-followups-6`; merge origin/claude/magical-wright-yhgtbn
first and before you push; push there only; no pull request. Never
LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions. Time limit 90
minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with send_message:
per item, the test, before and after, and anything left open.
