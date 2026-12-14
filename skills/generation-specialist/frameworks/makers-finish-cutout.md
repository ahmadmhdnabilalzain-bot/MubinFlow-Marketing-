# Background removal from the makers

Read 2026-12-11 from Bria, Photoroom and Leonardo pages. remove.bg's own
page returned another company's documentation, so its fields and limits
are "not found". Back to [makers-finish.md](makers-finish.md).

## Bria RMBG: use it for / avoid it for

- Use it for: product shots and hard images; cut-out through the API for
  client work.
- Avoid it for: video (not found on Bria's pages), semi-transparent
  objects and thin structures (Photoroom led there in Bria's own test),
  and using the weights commercially (CC BY-NC 4.0).
- Route: `engine.prod.bria-api.com/v2/image/edit`, header `api_token`;
  async with `request_id` and `status_url`, or `sync: true`. RMBG 2.0 is
  the default; send `"model": "RMBG3"` for RMBG 3.0.
- Price: USD 0.018 a picture for RMBG 3.0 (Bria blog, 2026-11-29). An
  older blog says 5 credits and USD 0.05, so treat it as an estimate.
- Free tier 100 generations, no card. Rate limits: free 10 a minute,
  pay-as-you-go 60, enterprise 1,000.
- Bria's own benchmark (a vendor in its own test, so one view only):
  234 hard images, average rank, lower is better: RMBG 3.0 1.51,
  Photoroom 1.87, RMBG 2.0 2.16, remove.bg 2.22, BiRefNet 3.56. On 48
  product shots: RMBG 3.0 1.15, Photoroom 1.83, remove.bg 1.94. RMBG 3.0
  trailed on semi-transparent and thin items, cluttered backgrounds and
  low contrast.

## Photoroom Remove Background

- Use it for: removing only the background; product pixels are unchanged,
  so a logo is not altered (except by the optional Green Screen Despill).
- `POST https://sdk.photoroom.com/v1/segment`, header `x-api-key`, form
  field `image_file`; fields `format`, `channels`, `bg_color`, `size`,
  `crop`. The Basic plan covers commercial use.
- Price: not read. Third-party quotes of USD 0.02 to 0.075 are not the
  maker's and must not be used.

## Leonardo `remove-bg` (a hosted model)

- Use it for: alpha-only mask output, a region of interest, a
  semi-transparency switch (keeps glass and veils; default on), shadows
  (`none`, `drop`, `3d`, `car`).
- `POST cloud.leonardo.ai/api/rest/v2/generationssync` (waits about 27
  s) or `/generations`. `size` auto, preview, full, 50MP; `format` png,
  jpg, webp; `channels` rgba or alpha. Unknown keys are rejected. PNG
  output is capped at 10 MP; use WebP above that.
- A sample reply showed USD 0.1047 for one call: not a price list.

## Video cut-out

- No maker page gives a video cut-out API with fields and price.
  Higgsfield names a Video Background Remover with no published price.
  Do not quote a price; say "not published".

## Rules for the plan

- Ask for PNG with alpha at 10 MP or less. Compare two routes on a real
  hair, glass and jewellery piece before choosing.
- Arabic text and calligraphy on a product: no page speaks of it. Test
  thin Arabic strokes; thin structures are where models are weakest.
- Check the decoded alpha channel and the edge on a dark and a light
  background before delivery.

## Choosing

- Bria RMBG 3.0 by API: a product cut-out for client work (weights are
  CC BY-NC 4.0, so not the weights); USD 0.018 a picture is an estimate.
- Photoroom `/v1/segment`: product pixels unchanged; semi-transparent
  and thin items; price not read.
- Leonardo `remove-bg`: an alpha-only mask, a region of interest or
  semi-transparency kept.
Near alternative: the cut-out playbook of the compositor; right when the
edge must be measured and held, which a one-call tool does not do.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
