ROLE: WORKER

# Brief: code build, round 6 (CB38 to CB52)

Owner (`LEDGER.md` 4dg, 4dh, 4di): every capability lives in our own
code; Higgsfield's best work is the floor for our media, and the build
comes before any proof. Most units here come from the repository study
in `docs/research/media-repos-build.md` (items B1 to B10) and the
cookbook in `skills/generation-specialist/frameworks/higgsfield-
cookbook*.md`. Read your item there first; it names the repository
that showed the idea. Write our own code from documented behaviour;
copy no code (several of those repositories have no licence).

## Rules for every unit

- Read the package you work in first and follow its style exactly:
  module split, zod checks, refusal wording, test style.
- Facts (limits, rules, API fields) come from current primary pages or
  the cited pack files, named in a comment at the top of the file with
  the date read.
- Tests only with stand-ins: no paid call, no generation (4cy), no
  post, no message to a real person, no key in any file.
- New files only, with your unit's prefix below; in an index file add
  export lines only (the lead joins them). Do not edit another unit's
  files or any file already present, except where your unit says so.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`, your package's typecheck
  and tests, `node tools/check-lines.mjs`, then `npm run check` in
  full. Push as soon as your package tests pass, before the full
  check. If you add a dependency, commit the lockfile and say so.
- Out of scope for everyone: `packages/studio`, `packages/scene-kit`,
  and the packages and prefixes other running units own:
  `delivery-profiles`, `finish`, `brand-kit`, `connect-threads`,
  `connect-pinterest`, `connect-tiktok`, `connect-linkedin`,
  `connect-snapchat`; engine and contract files named `rights-*`,
  `spend-watch-*`, `ad-spend-*`, `taste-*`; marketing services named
  `intake-guard-*`, `prepublish-*`, `social-report-*`.

## Units

In `packages/media-gen`, each with its own file prefix:

- **CB38 Webhook receiver (B1).** `hook-*.ts`: verify a signed
  finished-job callback, dedupe by job id, hand the result to the
  same store path as polling; polling stays the fallback.
- **CB39 Error taxonomy and retry (B2).** `fault-*.ts`: one typed set
  of provider faults (refused, rate, quota, timeout, content, bad
  input, server), back-off with jitter on reads and status only,
  never a blind retry of a paid create; a breaker per provider.
- **CB40 Asset lock gate (B3).** `lock-*.ts`: a character, product or
  place passes from draft to locked only after the stress test the
  item names; a film request that uses an unlocked asset is refused
  before spend.
- **CB41 Rule table before spend (B4).** `rules-*.ts`: per model and
  mode, the allowed media, counts, durations, ratios and field
  combinations from the cookbook, checked free before any paid call,
  each refusal naming the rule and its source.
- **CB42 Take log and stop ladder (B5).** `takes-*.ts`: every attempt
  recorded with prompt, settings, cost and verdict; the stop rule
  (when to change the prompt, the model, or stop and ask) from
  cookbook part 4; the 90 per cent first-pass aim (4de) measured.
- **CB43 Film fault lint (B6).** `lint-film-*.ts`: structural prompt
  rules for the named faults in cookbook part 4, beside the existing
  `prompt-lint.ts` (import it; do not edit it).
- **CB44 Capability catalogue and shot switch (B8).** `catalogue-*.ts`:
  what each model can do, from the cookbook, and a per-shot choice of
  model inside one film (4db: best model per job, no cheap models),
  with the reason recorded.
- **CB45 Delete after delivery (B9).** `retain-*.ts`: after delivery
  is verified, request deletion of the provider's copy where the
  provider offers it, record what was kept where and for how long.
- **CB46 Measured narration gate (B10).** `narration-*.ts`: for a
  narrated film, measure the voice track first and refuse a shot plan
  whose lengths do not fit it.

Elsewhere:

- **CB47 Scroll-scrub kit (B7).** New package `packages/scroll-kit`:
  frame extraction from a film, a manifest, pacing, a loader script
  for a page, and a seam check. Test on a small film made with ffmpeg
  in the test.
- **CB48 CRM connector.** New package `packages/connect-crm`: HubSpot
  and Zoho CRM, read contacts and deals, write a lead with its source
  and consent basis, idempotent by key. Klaviyo read of lists and
  flows. Stand-ins only.
- **CB49 Creator store and lead record.** New files
  `packages/marketing/src/marketing/services/creator-*.ts` and
  `lead-*.ts`: a creator record with scoring (fit, audience, past
  results, permit from CB14's records by id), and a lead record made
  from a message or comment for the CRM hand-off.
- **CB50 UAE media rates and the KPI tree.** New engine files
  `marketing/rates-*.ts` (dated UAE media rate data, each figure with
  its source and date, used by `admath-*` by import) and
  `marketing/kpi-tree-*.ts` (a KPI tree down from revenue, checking
  the arithmetic of a strategy's targets).
- **CB51 Reviewer sampling.** New files in
  `packages/marketing/src/marketing/services/sampling-*.ts`: pick the
  pieces a reviewer checks in bulk, by risk and at random, and a
  first-attempt share report over the attempts store.
- **CB52 Project manager digest.** New files `packages/watch/src/`
  named `digest-*.ts`: a daily task digest and an alert for overdue
  or at-risk tasks, sent once per cause, reusing the watch's pattern.

## Time, branch and report

- Time limit: 120 minutes.
- Branch: `claude/cb<n>-<short name>`, for example `claude/cb38-hook`.
  Push only to yours; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, and anything you could not do and
  why.
