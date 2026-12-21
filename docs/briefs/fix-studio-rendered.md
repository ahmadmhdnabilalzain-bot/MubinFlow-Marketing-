ROLE: WORKER

# FIX-STUDIO-RENDERED: every studio family renders, tested for real

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Where it stands

packages/studio now registers 20 families. On the integration branch:

- `npx vitest run` in packages/studio: 3 failures, all physics2d:
  tests/scene.test.ts ("keys are unique and numbers are finite",
  "same frame twice is identical") and tests/layout-check.test.ts
  ("no plate over a picture"): "the solver is still loading". bake.ts
  starts the engine at import, exports `engineReady`, and pushes it
  onto `globalThis.__studioWait`; nothing awaits it.
- 710 tests skip because the rendered suites need media from
  `pnpm --filter @payroll/marketing-studio assets`
  (scripts/fetch-assets.mjs, from commons.wikimedia.org and
  registry.npmjs.org). In worker containers the fetch was blocked and
  stand-ins were made; with stand-ins geo failed rendered checks (route
  off-centre 23 px against 20; contrast 1.79 against 4.5 on the route
  in Arabic and on the globe).
- packages/site-runtime tests/post-chain.test.ts fails: its mocked
  ShaderPass has no `uniforms`, and addGrade now reads
  `pass.uniforms["tDither"]`.
- `node tools/pool.mjs audit --full` check 5 (model call paths) fails
  with 2 items: tools/lib/order-timing.mjs and host-prod model-ask.ts
  default a service.

## Work

1. A ready gate: the shared runtime's `ready()` (packages/studio
   src/runtime.ts) awaits `Promise.all(globalThis.__studioWait ?? [])`;
   Node callers (scene tests, layout-check) await the same before the
   first frame. The three failures pass.
2. Real media: find why the fetch fails (proxy refusal, host or
   path) and make `assets` work here; if a host stays blocked, report
   it by name. Then run the rendered suites with real media. Fix every
   real failure (geo first). A test that skips for missing media in
   CI must fail loudly instead, or the CI job must fetch the media:
   read .github/workflows and choose, then say which.
3. post-chain test: the mock carries uniforms like the real pass.
4. Audit check 5: both call paths name their service; check 5 passes.
5. Live proofs (4kg) through the real renderer for families not
   re-run since registration: diagram, fx-joins, particles (both
   cases), geo, physics2d, puppet, stylise, track-pin. Append each
   to its docs/verification/<unit>.txt. Do not judge visuals (4tr).

Scope: packages/studio, packages/site-runtime tests/post-chain.test.ts,
tools/lib/order-timing.mjs, packages/host-prod model-ask.ts, the CI
workflow if chosen, their tests and verification files. Not LEDGER.md,
HANDOVER.md, org/rival-gaps. Do not hand-edit skills/studio-catalogue:
run `npm run gen`, which records it.

Rules: UAE only (4fq). British spelling. No claim of compliance. No
spend.

Merge origin/claude/magical-wright-yhgtbn first and before you push.
Branch `claude/fix-studio-rendered`; push there only; no pull request;
no sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: each item's
result, package counts with skips, proofs.
