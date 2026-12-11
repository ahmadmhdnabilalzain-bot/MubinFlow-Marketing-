ROLE: WORKER

# Brief: round 10 (dialects, spend joins, render gates, guidance)

Owner direction (`LEDGER.md` 4dm, 4dn, 4dk): Higgsfield mastery to 10
of 10, with far more work in parallel. Prompts are a method: one
grammar, one dialect per model family (`packages/media-gen/src/`
`prompt-grammar-*.ts`, `prompt-dialect-*.ts`, `prompt-build.ts`).

## Rules for every unit

- Facts come from the maker's own current pages, named with the date
  read. A fact nobody states is marked "not found", never guessed.
- No paid call, no generation, no sign-up, no key in any file.
- Follow the style of the files around yours: zod input, refusals in
  plain words, stand-in tests only. In a package `src/index.ts` add
  export lines only.
- Touch only the files your unit names. New files carry your prefix
  where the unit says so.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`; your package's typecheck
  (`npx tsc --noEmit`) and tests (`npx vitest run`);
  `node tools/check-lines.mjs`; `npm run -s gen:check`; for pack
  files `node tools/validate-pack.mjs --all`. Do not run the full
  `npm run check`.
- Time limit 120 minutes. Branch `claude/r10-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks you ran and their results, and what is not done.

## Dialects checked against the makers (DV)

PM2 built the dialects (branch `claude/pm2-grammar`, which your
session starts from); all but Seedance are marked unverified. Each
unit reads the maker's own prompting guide and API page, rewrites its
dialect files to match, records the source and date in a header
comment, marks the dialect verified, and adds its own test file
`packages/media-gen/tests/prompt-dialect-<family>.test.ts` (do not edit
`prompt-dialect.test.ts`). Keep `prompt-build.ts`, the grammar files
and `prompt-dialect-types.ts` unchanged; if the types cannot carry what
the maker needs, stop and report.

- **DV1** `prompt-dialect-kling.ts`, `prompt-dialect-minimax.ts`.
- **DV2** `prompt-dialect-veo.ts`, `prompt-dialect-nano-banana.ts`.
- **DV3** `prompt-dialect-gpt-image.ts`, `prompt-dialect-seedream.ts`,
  `prompt-dialect-wan.ts` (Wan and Happy Wan).

## Spend and reports (TK, SW, AG)

- **TK1 TikTok report scope.** `packages/connect-tiktok/src/`
  `spend-join.ts` holds `ADS_GRANT = "ad.report"`, a guess. Find the
  real permission name for reading ad reports in the TikTok API for
  Business documentation, set it, and cite the page in a comment. If
  the docs name no scope string (permissions granted per app), change
  the check to match what the docs say and test it. Files:
  `spend-join.ts` and its test.
- **SW1 Campaign mapping and stored alarms.** `MarketingSpendEntry`
  `.campaign` is typed as our campaign id but receives the platform's
  id. Add a mapping step (new file
  `packages/engine/src/marketing/spend-campaign-map.ts`) that turns a
  platform id into ours through a host-supplied lookup and refuses an
  unmapped id in plain words. Then store the spend alarms
  (`spend-pace`, `spend-daily-cap`, `spend-lifetime-cap`,
  `spend-cost-rise`, `spend-no-conversions`) through a host-supplied
  store (new file `spend-alarm-store.ts`), with no repeat of an alarm
  already open. Wire both into `spend-watch.ts`. Tests beside the
  existing spend-watch tests. Files: those three plus tests and the
  engine `marketing/index.ts` export lines.
- **AG1 Agent guidance for the report tools.** The tools
  `social_report` and `spend_watch` exist in code
  (`packages/contract/src/marketing-tools.ts`,
  `packages/marketing/src/marketing/services/toolhost-report-*.ts`)
  but no agent is told when to use them. Write the guidance in
  `skills/marketing-analyst/tools.md`, `skills/performance-lead/`
  `tools.md` and `skills/social-media-manager/tools.md`: when to call,
  inputs, what the answer means, what to tell the client, what not
  to do. Add one scenario and rubric line per pack in that pack's
  eval files.

## Render gates (RG)

- **RG1 Gate every render path.** Only `renderTimeline` is gated by the
  free checks today. Find every other path in `packages/edit/src/`
  that produces a deliverable (`finishing.ts`, `render.ts` and any
  other) and route it through the same gate, with tests. Files:
  `packages/edit/src/` and `packages/edit/tests/`.

## fal.ai (FA), owner `LEDGER.md` 4do

Topaz is dropped. Do not build or study it.

- **FA1 fal.ai catalogue against our gaps.** From fal.ai's own model
  pages and API reference (read-only; no key, no call that costs),
  list every model and tool fal.ai serves today for pictures, film,
  lip-sync, upscaling, frame rate, background removal, voice and
  sound: endpoint id, inputs, limits and price, each with the page
  and date read. Then mark, for each of these, whether fal.ai serves
  it and at what price against the maker's direct price: GPT Image
  2.6, Nano Banana 3, Seedream 5.5, Seedance, Kling, Veo, Wan and
  Happy Wan, MiniMax, the Sync lip-sync models, video and image
  upscalers, background removal. Extend `packages/media-gen/src/`
  `prices-fal.ts` with the rows you read (rows only, same shape) and
  its test. Out: `docs/benchmarks/makers/fal-catalogue.md` and
  `docs/benchmarks/makers/fal-gaps.md`. Do not touch `fal-film.ts`.
