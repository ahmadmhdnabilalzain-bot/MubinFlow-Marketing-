# Picture catalogue

Verified: 2026-12-10

Read this to pick a picture model or check an endpoint id. The
developer pages list 14 families and 17 entries; Soul ID is a
training workflow, not a generator [S13]. Limits below come from each
page read on 2026-12-10, cited in the family files.

## Entries and ids [S13]

- SOUL (`higgsfield-ai/soul/standard`), SOUL V2
  (`higgsfield-ai/soul/v2/standard`), SOUL Cinema
  (`higgsfield-ai/soul/cinema`): soul-models.md.
- Soul ID (`POST /v1/custom-references`): soul-models.md.
- Marketing Studio Image 2.0 Alpha, 2.5 Flare, 2.5 Sunburst
  (`marketing-studio/image`, `.../flare`, `.../sunburst`) and Ads
  Studio (`higgsfield/ads-studio/v1.0`): marketing-and-ads-studio.md.
- Grok Image 2.0 (`xai/grok-imagine-image-2.0`), Recraft V4.1 in four
  forms (`recraft/v4.1/text-to-image`, `.../pro/...`, `.../utility/
  ...`, `.../utility/pro/...`), Qwen Image 3 (`alibaba/qwen-image-3/
  text-to-image` and `/edit`), Ideogram 4.0 (`ideogram/v4.0`),
  Z-Image Turbo (`z-image/turbo`): other-picture-models.md.

## Not on the developer pages

The connector offers more: GPT Image 2.6 (and Flare) with GIF and SVG
output and up to 4k, Nano Banana 2.1 (cartoon characters only), 3 (to
8k, by name) and Pro, Seedream 5.5, Soul Cast, Soul Location, Cinema
Studio Image 2.5, DTC Ads
[S24]. They are not callable through the API as documented; the
product's adapter refuses any model without a developer page
(adapter.md). Never promise one of them to a client from the API
route.

## Side by side

- Resolution vocabulary differs: Soul uses `720p` and `1080p`
  tiers [S32]; Marketing Studio, Qwen, Z-Image, Grok, Recraft use
  `1k`, `2k`, `4k` [S33][S49]. The adapter reads 1K as 1024 on the
  long edge (an assumption to verify with a first output).
- Batches: Soul V2 `batch_size` 1 or 4 [S32]; Ads Studio 1 to 8
  concepts [S29]; others one image per request [S100].
- Reference limits: Marketing Studio 16 [S33]; Ads Studio 10 [S29];
  Grok 10; Qwen edit 3; Ideogram 1 [S100][S49][S50].
- Seeds: Soul, Soul Cinema, Qwen and Z-Image take `seed`; Marketing
  Studio, Ads Studio and Ideogram do not [S32][S52][S49][S51][S33]
  [S29][S50].

## Choosing in one line

Campaign product shot or ad with references: Marketing Studio
Sunburst. Ad concepts from a brief: Ads Studio. Fashion and
portrait: Soul 2. Cinematic mood still: Soul Cinema. Logos, icons,
palette control and flat product shots: Recraft. Exact English text on
picture: Ideogram, then check. Edit of a supplied picture: Qwen Image 3 edit or
Marketing Studio with references. Rules and routes: choosing-a-model.md.

## Cheap models: a fact, not a route

Z-Image Turbo and Soul at 720p are the catalogue's cheap entries. They
are not a client route: no draft or smaller-size trial before the
final (`LEDGER.md` 4db). Seeds are model-specific: a seed from one
model does not carry to another.

## Traps

- The catalogue counts (14 families, 17 entries) move; re-read
  before quoting [S17446].
- A model listed in the catalogue may be blocked (423) or disabled
  (503) for your account [S17430].
