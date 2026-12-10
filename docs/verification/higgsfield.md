# Verification: higgsfield

Shared pack `skills/higgsfield`, questions in
`evals/higgsfield/questions.md`. Branch `claude/kb-higgsfield`.

## What was built

- 30 topic files, `SKILL.md` router and `sources.md` (35 sources, all
  primary: the platform's developer pages, its Terms of Use, its help
  centre, its pricing page and its read-only connector tool).
- 41 factual questions with expected answers and the file that holds
  each.
- A pack entry in `org/packs.json`, and one line linking the pack in
  each of generation-specialist, graphic-designer and quality-reviewer.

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
  2.0 text, Cinema Studio 4.0, Genjutsu (three), Ads Studio, Soul V2,
  Soul Cinema, Marketing Studio Flare and Sunburst, Soul ID, Kling 3.0
  (Pro text, 4K image, Turbo text), Kling O3 first-last-frame, Wan 3.0
  reference, Wan 2.7 text, HappyHorse 1.1 reference, LTX-2.5 text
  fast, MiniMax H3 reference, Hailuo 2.3 text, PixVerse V6 text, Grok
  Imagine Video 1.5 reference, Recraft V4.1, Qwen Image 3 edit,
  Ideogram 4.0, Z-Image Turbo; and the FAQ, capacity, usage, support,
  organisation, client library and changelog pages.
- Not re-read, still `[table]` or `[unverified]`: Seedance 2.0 image
  and reference, Kling 2.5, 2.6, motion control and Omni, Wan 3.0
  text, image and Prime, Wan 2.6, Happy Horse 1.0 and text and image
  of 1.1, LTX Pro and image, MiniMax H3 text and image, Hailuo and
  PixVerse image, SOUL standard, Marketing Studio 2.0 Alpha, Grok
  Image, the other Recraft forms and Qwen text-to-image; also the
  access-control, webhook-security and managing-members pages.
- No paid call was made; the `/estimate` endpoint was not called and
  no dollar price per second per tier was measured.
- `npm run gen` writes the org and policy files but its agent step
  cannot load in this container (a module is missing), so the
  generated agent files were not rebuilt. Four tool tests fail with
  or without this pack: the files in the repository are up to date
  with the data; the catalogue on disk is what the components
  generate; gen:check fails when the catalogue is stale, and gen
  repairs it; a stray file in the skill is stale, and gen removes it.
