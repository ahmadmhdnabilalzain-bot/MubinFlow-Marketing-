# Verification note: scrapecreators

What was built: the shared pack `skills/scrapecreators/` (router,
22 topic files, sources) and `evals/scrapecreators/questions.md`
(37 questions), with the pack's entry in `org/packs.json`.

## Coverage map

- Route choice: `routes.md`.
- Brief: every model or endpoint the product may use, inputs, limits,
  prices, quotas, failure modes: `how-the-api-works.md`,
  `credits-and-costs.md`, `firecrawl-route.md`, the platform files
  (`instagram.md`, `tiktok.md`, `facebook.md`, `x-twitter.md`,
  `youtube.md`, `linkedin.md`, `other-platforms.md`),
  `errors-and-recovery.md`, `bulk-and-pagination.md`.
- Ad-library providers beside it: `ad-libraries.md`.
- Craft, worked examples, cheap tells: the platform files,
  `reading-the-data.md`, `recipes-competitors.md`,
  `recipes-trends.md`, `recipes-community.md`.
- Terms on training, ownership and commercial use:
  `terms-and-privacy.md`.
- How the product's adapter calls it and what it lacks:
  `adapter.md`, `firecrawl-route.md`.
- UAE: `uae-use.md`. Other doors (MCP, CLI, payments):
  `integrations.md`.

## Checks

`node tools/validate-pack.mjs skills/scrapecreators` and
`node tools/check-lines.mjs` pass at the last commit.

## What remains

- Endpoint pages for YouTube channel videos and shorts, link-in-bio,
  Snapchat, Telegram and similar were read from the catalogue only,
  not page by page; the pack says where a parameter is unconfirmed.
- The TikTok Commercial Content Library help page and the Google Ads
  Transparency Center FAQ returned no usable text; their coverage is
  stated with `[unverified]` or through the Firecrawl catalogue.
- The vendor's privacy policy was not read.
- The pack states no UAE legal rule beyond the law's existence.
- No paid call was made; field lists come from the published
  specification and the Firecrawl catalogue, so a first live call
  with a small bound should compare one response with them.
