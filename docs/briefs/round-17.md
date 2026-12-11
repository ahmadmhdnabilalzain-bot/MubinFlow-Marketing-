ROLE: WORKER

# Brief: round 17 (routes by price, TikTok ids, recipe slips)

Owner direction (`LEDGER.md` 4db, 4dc, 4dl, 4ch, 4dn): best model per
job, from the cheapest honest route, with dated prices. Round 15's
`docs/benchmarks/makers/routing-refresh.md` (section "Pack and code
changes this implies") lists the changes; round 17 makes them, plus
two loose ends.

## Rules for every unit

- Touch only the files your unit names; other fixes go in your
  report. Facts carry a source and a date, or "not found".
- Ledger rules win: no draft, Flash, Lite, Mini or 480p on client
  work (4db); no 4K without the client's written ask (4dc); Topaz is
  dropped (4do); no paid generation (4cy).
- No key, relay address or secret in code, tests or docs.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `node tools/check-lines.mjs`; for pack or docs files
  `pnpm install --frozen-lockfile`, `node tools/validate-pack.mjs
  --all` and `npm run -s gen:check`; for code, each touched
  package's `npm run -s typecheck` and `npx vitest run`, and the
  root `npm run typecheck`.
- Time limit 90 minutes. Branch `claude/r17-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## Units

- **RT1 benchmark docs agree.** Files: `docs/benchmarks/`
  `best-tools.md`, `best-tools-2.md`, `launch-gate.md`,
  `higgsfield/credits-at-defaults.md`, `makers/finish-upscale.md`,
  `makers/picture-index.md`. Items 1, 3, 4 and 5 of the list: drop
  the Topaz pick (SeedVR2 with its evidence, FLUX 3 as challenger);
  fal is now held (a fal.ai key is saved on the environment, 4do);
  reconcile the Plus credit value from the dated plan page (say which
  figure holds and why); add the Higgsfield credit column to the
  picture index; add launch-gate entries for a fal Wan 3.0 proof clip
  and SeedVR2 against FLUX 3, as future proofs (not run now, 4cy).
- **RT2 model families.** Files: `skills/generation-specialist/`
  `frameworks/model-families.md`. Item 2: the Wan 3.0 route note and
  a dated Seedance 2.5 price line, the 0.118 against 1.164 a second
  gap marked unproven until a host estimate is logged.
- **RT3 fal price rows.** Files: `packages/media-gen/src/`
  `prices-fal.ts` and its test, and `packages/contract/src/`
  `marketing-hidden-names.ts` with its test. Item 6: add the hidden
  names first, then the Wan 3.0 and Seedance 2.5 rows from
  `docs/benchmarks/makers/fal-catalogue.md`, dated.
- **RT4 route table and guard.** Files: new
  `packages/media-gen/src/route-table.ts` and its test, and
  `route-guard.ts` with its test. Items 7 and 8: a per-job route
  table (model, route, unit price, date read) built from the price
  modules (read them, do not edit them), a function that returns the
  cheapest route to the chosen model and flags a host estimate above
  the dated list price, and a guard that refuses Flash, Lite, Mini,
  draft or 480p rows for client work and any 4K size without the
  written-ask flag. Read `route-guard.ts` first; extend, do not
  duplicate.
- **BI1 TikTok long ids.** Files: `packages/connect-tiktok/src/`
  `session.ts`, `ads-read.ts`, `ads-read-rows.ts`, `http.ts` and
  their tests. TikTok ids (scopes, advertiser, campaign, ad) can pass
  2^53 and `JSON.parse` corrupts them. Find every path that parses
  TikTok JSON with such ids, and keep the ids as strings (one shared
  helper; `signin-business.ts` already does this, reuse its way and
  move the helper to `http.ts` if that is cleanest, updating
  `signin-business.ts` only to import it). Test with a real 19-digit
  id.
- **RS1 recipe ratio slips.** Files: `skills/generation-specialist/`
  `frameworks/higgsfield-recipe-happy-wan.md` and
  `higgsfield-recipe-seedance.md`. Move the ratio from the "format
  line" to a plan-block setting, never prompt words, per rule N6 in
  `frameworks/prompt-method.md`.
