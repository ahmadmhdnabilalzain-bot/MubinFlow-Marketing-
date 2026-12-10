# Verification: higgsfield

Shared pack `skills/higgsfield`, questions in
`evals/higgsfield/questions.md`. Branch `claude/kb-higgsfield`.

## What was built

- 31 topic files, `SKILL.md` router and `sources.md` (108 sources, all
  primary: the platform's developer pages, its Terms of Use, its help
  centre, its pricing page and its read-only connector tool).
- 41 factual questions with expected answers and the file that holds
  each.
- A pack entry in `org/packs.json`.

## Coverage map

- Auth, lifecycle, polling, cancel, delete: `api-lifecycle.md`
- Errors and recovery: `errors-and-recovery.md`
- Rate limits, queue, idempotency, batching: `limits-and-queueing.md`
- Uploads and retention: `files-and-retention.md`
- Webhooks and clients: `webhooks-and-sdk.md`
- Prices, quotes, credits: `pricing-and-estimates.md`
- Training, ownership, marks: `terms-and-ownership.md`
- Console, connector, API differences: `mcp-and-console.md`
- Product adapter and gaps: `adapter.md`
- Video and picture catalogues: `catalogue-video.md`,
  `catalogue-picture.md`
- Seedance 2.5 (five workflows), Seedance 2.0: `seedance-2-5.md`,
  `seedance-2-0.md`
- Kling, Wan, Happy Horse, other film models, Cinema Studio,
  Genjutsu: `kling.md`, `wan-and-happy-horse.md`,
  `other-video-models.md`, `cinema-studio.md`, `genjutsu.md`
- Soul, Marketing Studio, Ads Studio, other picture models:
  `soul-models.md`, `marketing-and-ads-studio.md`,
  `other-picture-models.md`
- Craft: `choosing-a-model.md`, `prompting-video.md`,
  `prompting-picture.md`, `references-and-consistency.md`,
  `recipes-video.md`, `recipes-picture.md`, `judging-output.md`,
  `uae-use.md`

## Checks

- `node tools/validate-pack.mjs skills/higgsfield`: pass.
- `node tools/check-lines.mjs`: pass.

## What remains

- Every endpoint page named in the pack was read on 2026-12-10,
  directly or through a reader tool, and its fields are cited. The
  console catalogue (`dash.higgsfield.ai/api/v2/catalog-models/`)
  confirmed the per-second and per-picture rates.
- Left open: the rate of a given tier and length (the pages and the
  catalogue give a starting rate only), content-policy rules behind
  `nsfw`, model timeouts, per-file upload size limits, whether the
  plan gates on Seedance 2.0 in the connector apply to the API (one
  `[unverified]` tag), and the managing-members and API-reference
  overview pages.
- No paid call was made; the `/estimate` endpoint was not called.
- Holder links in the role SKILL.md files are left to a later unit.
- `npm run gen` writes the org and policy files but its agent step
  cannot load in this container. Four tool tests fail with or without
  this pack (the files in the repository are up to date with the data;
  the catalogue on disk is what the components generate; gen:check
  fails when the catalogue is stale, and gen repairs it; a stray file
  in the skill is stale, and gen removes it).
