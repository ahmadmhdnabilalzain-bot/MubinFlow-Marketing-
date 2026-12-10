# Verification: higgsfield

Shared pack `skills/higgsfield`, questions in
`evals/higgsfield/questions.md`. Branch `claude/kb-higgsfield`.

## What was built

- 29 topic files, `SKILL.md` router and `sources.md` (35 sources, all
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

- Model pages read live on 2026-12-10: Seedance 2.5 (five), Seedance
  2.0 text, Cinema Studio 4.0, Genjutsu motion transfer, Ads Studio,
  Soul V2, Marketing Studio Flare, Soul ID. Limits for the other
  families come from the product's catalogue table of 2026-12-06 and
  are marked `[table]` or `[unverified]`; they should be re-read.
- No paid call was made; no price was measured. The `/estimate`
  endpoint was not called.
- Not read: the FAQ, support, capacity and SDK pages, the changelog,
  and the Sunburst and Alpha Marketing Studio pages.
- Role `SKILL.md` links to this pack (holders) are not added here.
