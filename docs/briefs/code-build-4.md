ROLE: WORKER

# Brief: code build, round 4 (CB14 to CB24)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our own code, not only as a skill text. Where a public tool
does the job and its licence does not allow use, we write our own
version from its documented behaviour, never copying its code. The
audits in `docs/assessment/code-coverage/` rank what is missing; read
the rows for your unit first (`CC1*.md`, `cc2*.md`, `cc3*.md`, `cc4*.md`).

## Rules for every unit

- Read the package you work in first and follow its style exactly:
  module split, zod checks, refusal wording, test style.
- Facts (limits, rules, API fields) come from current primary pages,
  cited in a comment at the top of the file with the date read.
- Tests only with stand-ins: no paid call, no live campaign, no post,
  no message to a real person, no key in any file. Where a key is
  needed, read it only through the package's existing keys path.
- A shared index file: add export lines only; the lead joins them.
- The agent's written figures are not trusted: code computes them
  from records, and a document check compares the two and names each
  figure that differs.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance, certification or
  regulator acceptance: a gate says "within the rules we hold".
- Checks: `pnpm install --frozen-lockfile`, then `npm run check` in
  full must pass. If you add a dependency, commit the lockfile change
  and say so.
- Out of scope for everyone: `packages/studio`, `packages/scene-kit`,
  `packages/connect-meta`, every engine file already present (you add
  new files only, and export lines in index files), and the files of
  another unit below. Only CB24 touches `packages/media-gen` and
  `packages/edit`. Use existing code by importing it.
- Code already merged that you build on: Gulf calendar
  (`gulf-calendar-*`), pre-flight gates (`preflight-*`, may still be
  arriving), ad maths (`admath-*`), UTM (`utm-*`), Google read
  connectors (`packages/connect-google`), site audit
  (`packages/site-look`). Read them before you design.

## Units
- **CB14 Rights and permit records.** New files
  `packages/contract/src/rights-*.ts` (record shapes) and
  `packages/engine/src/marketing/rights-*.ts` with tests. One record
  per creator permit (UAE media council advertiser permit, Saudi
  Mawthooq), stock, music or font licence, and an AI tool's terms:
  holder, scope (platforms, territories, media), start, end, proof
  file reference. A check before use: is this asset or creator
  covered for this post's platform, country and date; warn 30 days
  before expiry. Expose `rightsGate` for the pre-flight to call;
  do not edit `preflight-*`.
- **CB15 Trend scan and rate.** New files
  `packages/public-provider/src/trend-*.ts` (public sources: tags,
  sounds and news through the provider's existing paths) and
  `packages/engine/src/marketing/trend-*.ts` with tests: rate of rise
  with counts and span shown, the two-source rule before a trend is
  called, and a sensitivity screen with red gates (religion, royals,
  politics, tragedy, other brands' crises) in English and Arabic.
  Read `skills/trend-analyst` first.
- **CB16 Gulf Arabic lexicon.** New files
  `packages/engine/src/arabic/lexicon-*.ts` (or the engine's Arabic
  folder as it stands) with tests: Gulf and Saudi usage by country,
  every entry with an attested public source and date read (owner
  4cx: no native speaker, so the attested-usage check stands in);
  religious and royal terms list; a check that flags a word whose
  usage in the target country has no attestation. Read
  `skills/arabic-copy`, `skills/uae-market`, `skills/gcc-markets`.
- **CB17 Intake safeguards.** New files in `packages/marketing`
  services named `intake-guard-*.ts` with tests: scan intake notes and
  uploads' text for passwords, keys, card and bank numbers, and hold
  them out of records the way cards are screened now; compute the
  cost per result the stated budget implies against the stated goal
  and flag a goal the budget cannot reach, using `admath-*`.
- **CB18 Google Ads read connector.** New files
  `packages/connect-google/src/gads-*.ts` with tests, read only:
  account structure, campaigns, ad groups, keywords, search terms,
  spend and conversions by day, through the Google Ads API's current
  version (cite it). Same auth path as the existing Google connectors.
  Stand-in responses only.
- **CB19 Spend watcher.** New engine files
  `marketing/spend-watch-*.ts` with tests: pacing against the plan
  (ahead, on, behind with the margin), daily cap and lifetime cap
  breaches, a sudden cost-per-result rise against a baseline, a
  campaign spending with no conversions past a threshold; each raises
  an alarm record in the shape the existing alarms use, with the
  figures shown.
- **CB20 Ad spend read for TikTok, LinkedIn and Snapchat.** New files
  `ads-read-*.ts` in `packages/connect-tiktok`, `connect-linkedin` and
  `connect-snapchat` with tests: spend, impressions, clicks and
  conversions by day and campaign, read only, into one shared shape
  the spend watcher can read (define it in `packages/contract` as
  `ad-spend-*.ts`; CB19 imports it, so push that file first).
- **CB21 Product feed validator.** New engine files
  `marketing/feed-*.ts` with tests: read a product feed (CSV, TSV,
  XML), check it against the Google Merchant and Meta catalogue field
  rules (required fields, formats, price and currency, availability,
  image size, title length, AED and SAR), and list each fault with
  row and field.
- **CB22 AI-answer check.** New engine files `marketing/ai-answer-*.ts`
  with tests: a fixed prompt set per client (English and Arabic),
  run through a passed-in model caller, recording whether the brand is
  named, its position, the competitors named, and the sources cited;
  a trend over runs. Tests use a stand-in caller only.
- **CB23 Out-of-home and DOOH profiles.** New files
  `packages/delivery-profiles/src/dooh-*.ts` with tests: screen and
  print sizes, resolution, frame rate, duration, safe areas and
  reading distance rules for common UAE out-of-home formats, and a
  spec checker for a finished file; a legibility test on text size
  against viewing distance. Cite each source; mark a spec "confirm
  with the operator" where no public page gives it.
- **CB24 Wire the media pieces into the router.** In
  `packages/media-gen` and `packages/edit`: add the `mask` role in
  `sheet.ts` and `refs.ts`; let the host set
  `openaiImageInputTokens` and `runpodMatteSecondsPerFrame`; wire
  `edit/refuse.ts`; route the ElevenLabs functions (voice settings,
  long text, pronunciation, isolation, dubbing) and the matte and
  GPT Image edit paths through the same planner and price checks as
  the rest. Tests with stand-ins.

## Time, branch and report

- Time limit: 120 minutes.
- Branch: `claude/cb<n>-<short name>`, for example
  `claude/cb14-rights`. Push only to yours; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, and anything you could not do and
  why.
