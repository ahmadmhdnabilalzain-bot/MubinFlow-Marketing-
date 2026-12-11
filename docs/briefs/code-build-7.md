ROLE: WORKER

# Brief: code build, round 7 (CB53 to CB58)

Rounds 5 and 6 built parts that stand alone: tested, exported, but not
yet called from the paths that run. This round joins them in. Owner
direction (`LEDGER.md` 4dg, 4dh, 4di): every capability lives in our
own code, and the build comes before any proof.

## Rules for every unit

- Read the files named in your unit and the package's style first,
  and follow it exactly: module split, zod checks, refusal wording,
  test style.
- You may edit only the existing files your unit names, plus new
  files with your unit's prefix. Keep every existing test passing;
  change an existing test only where your join changes the behaviour
  it checks, and say which in your report.
- Tests only with stand-ins: no paid call, no generation (4cy), no
  post, no message to a real person, no key in any file.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`, your package's typecheck
  and tests, `node tools/check-lines.mjs`, `npm run -s gen:check`,
  then `npm run check` in full (set `STUDIO_ASSETS_OFFLINE=1`). Push
  as soon as your package tests pass, before the full check.
- Out of scope for everyone: `packages/studio`, `packages/scene-kit`,
  and every file another unit below names.

## Units

- **CB53 Intake guard joined.** Edit
  `packages/marketing/src/marketing/services/intake-input.ts` (and
  `intake.ts` only if the call must go there) so every intake runs
  the guards in `intake-guard-secrets.ts`, `intake-guard-hold.ts` and
  `intake-guard-cost.ts` before anything is kept. A secret found is
  refused and never stored; a hold stops the intake with its reason;
  the cost check runs before any paid step. Prefix `intake-join-*`.
- **CB54 Ad spend joined.** In `packages/connect-tiktok`,
  `connect-linkedin` and `connect-snapchat`, make each connector's
  `readSpend` call the package's `ads-read.ts` reader instead of
  refusing (edit each `src/index.ts`). In `packages/engine`, make
  `spend-watch-types.ts` take `AdSpendRow` from `@payroll/contract`
  in place of its own copy (`SpendDay` stays as an alias). Decision:
  TikTok's ad reader needs an advertiser grant that a content link
  does not hold; when the link lacks it, `readSpend` refuses in plain
  words ("this link does not include ad reporting; reconnect with ad
  access"). Linking that grant is a later unit. Prefix
  `spend-join-*` in each package.
- **CB55 Film checks before spend.** In `packages/media-gen`, edit
  `film-plan.ts` and `hf-routing.ts` so a film request passes, in
  order and free of charge: `lockGate` (CB40), `checkRules` (CB41),
  `lintFilm` (CB43, warnings kept on the plan, never blocking) and
  `chooseForShot` (CB44, the swap record kept on the plan), before any
  paid create. Any refusal stops the request and names the shot.
  Prefix `film-chain-*`.
- **CB56 Callback, faults and retention joined.** In
  `packages/media-gen`, edit `queue-film.ts` and `provenance.ts` (and
  the store hand-off they use) so: a verified callback (`receiveHook`,
  CB38) settles a job through the same path as polling, once
  (`settleOnce`); status reads go through `guardedRead` (CB39) and a
  paid create through `callOnce`; after the stored copies are checked,
  `retainAfterDelivery` (CB45) runs and its record joins the
  provenance. Do not touch `film-plan.ts` or `hf-routing.ts` (CB55).
  Prefix `job-join-*`.
- **CB57 Narration gate in the edit.** In `packages/edit`, the
  assembly step refuses a cut whose narration receipt (CB46,
  `gateNarration` in media-gen) is missing or refused, and uses the
  receipt's measured line lengths for shot timing. If `edit` does not
  depend on `media-gen`, take the receipt through its own zod schema
  that matches the shape; do not add a dependency cycle. Prefix
  `narration-join-*`; edit only the assembly file you join it to.
- **CB58 Social report and spend alarms reach the agents.** Make the
  weekly social report (CB32, `social-report-*`) and the spend alarms
  (CB19, `spendWatch`) callable by the agents the way other marketing
  tools are: read how the tool host and `packages/runner` add a tool,
  add the two tools the same way, and update the runner's tool count
  test. The social report tool refuses a written report whose figures
  differ from the computed ones (`social-report-check.ts`). Prefix
  `toolhost-report-*`.

## Time, branch and report

- Time limit: 120 minutes.
- Branch: `claude/cb<n>-<short name>`, for example
  `claude/cb53-intake-join`. Push only to yours; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, and anything you could not do and
  why.
