# Finishing tools from the maker: background removal (KT4)

Read on 2026-12-11. Routes named: Topaz matting, Bria RMBG, Photoroom
Remove Background API, Leonardo's `remove-bg` model, and the
RunPod-hosted route we already priced. No sign-up, no key, no paid
call. A fact not stated is "not found".

Honest limits of this read: remove.bg's own page returned another
company's documentation (Leonardo's), so remove.bg's fields and limits
are not found here. Photoroom's price page and parameter reference were
not opened. Bria's benchmark below is run by Bria, a vendor in it.

## Topaz matting (`/image/v1/matting/async`)

- Image in (JPEG, PNG, TIFF), PNG out only, same job flow and credit
  rules as the rest of the Image API (see `finish-topaz.md`). Credits
  per megapixel for this model: not found. Quality on hair, glass and
  smoke: no statement on the pages read.

## Bria RMBG (`engine.prod.bria-api.com/v2/image/edit`)

- Header `api_token`. Calls are asynchronous and return a `request_id`
  and `status_url`; `sync: true` blocks. The reference lists background
  removal and replacement beside erase, expand, upscale and relight.
- Models: RMBG 2.0 is the default; send `"model": "RMBG3"` for
  RMBG 3.0. API price for RMBG 3.0: USD 0.018 a picture (Bria's blog,
  checked by Bria on 2026-11-29). One older blog says a removal costs
  5 credits and USD 0.05 on each plan; the two disagree, so the price
  is an estimate until the pricing page is read.
- Free tier: 100 free generations, no card. Rate limit: free 10 a
  minute, pay-as-you-go 60, enterprise 1,000.
- Licence: RMBG 3.0 weights are CC BY-NC 4.0; commercial use needs a
  separate agreement, so use it through the API for client work. BiRefNet
  lists an MIT licence.
- Bria's own benchmark, 234 hard images, average rank (lower is better):
  RMBG 3.0 1.51, Photoroom 1.87, RMBG 2.0 2.16, remove.bg 2.22, Ideogram
  2.76, BiRefNet 3.56. On 48 product shots: RMBG 3.0 1.15, Photoroom
  1.83, remove.bg 1.94. Where RMBG 3.0 did not lead: semi-transparent
  objects and thin structures (Photoroom), cluttered backgrounds
  (remove.bg), low contrast (RMBG 2.0). It ranked last on 5 of 234.
  Read it as one vendor's measurement; compare on our own pieces.
- Video background removal: not found on Bria's pages read.

## Photoroom Remove Background API

- `POST https://sdk.photoroom.com/v1/segment`, header `x-api-key`,
  form field `image_file`; the body returned is the cut-out. Fields
  named: `format`, `channels`, `bg_color`, `size`, `crop`. Only the
  background is removed; pixels of the product are not changed (so a
  logo cannot be altered), except by the optional Green Screen Despill.
- The Basic plan is the one for commercial use of `/v1/segment`. Price
  per picture: not read (third-party pages quote USD 0.02 to 0.075 and
  prepaid monthly blocks; not the maker's, so not used).
- Photoroom's own benchmark pointer was not opened.

## Leonardo `remove-bg` (a hosted model, not a maker's own cut-out)

- `POST cloud.leonardo.ai/api/rest/v2/generationssync` (waits up to
  about 27 s) or `/generations` (async). Fields: `size` (`auto`,
  `preview`, `full`, `50MP`), `type` hint (`auto`, `person`, `product`,
  `car`, `animal`, `graphic`, `transportation`, `other`), `format`
  (`png`, `jpg`, `webp`), `channels` (`rgba` or `alpha` mask), `crop`,
  `crop_margin`, `bg_color`, `shadow_type` (`none`, `drop`, `3d`,
  `car`), `shadow_opacity`, `semitransparency` (default true, keeps
  glass and veils), `roi`, `position`, `scale`, and a background image.
  Unknown keys under `parameters` are rejected. PNG output is capped at
  10 MP; use WebP above that. The sample reply shows a cost of USD
  0.1047 for one call; not a price list.
- Useful design points for us: an alpha-mask-only output, a region of
  interest, and a semi-transparency switch.

## Video background removal

- No maker page read gives a video cut-out API with fields and a
  price. Higgsfield's connector names a Video Background Remover (price
  not published, see `docs/benchmarks/higgsfield-tools.md`). Our own
  RunPod route is priced at USD 0.75 an hour of a 24 GB GPU in
  `matte-prices.ts`; nothing new was learned about it here.

## For our system

- Ask for a cut-out with alpha as PNG, 10 MP or less, and compare two
  routes on a real hair, glass and jewellery piece before choosing.
- Arabic text and calligraphy on a product: no page speaks of it. Test
  thin Arabic strokes; thin structures are where models are weakest.
