# GPT Image 2.6 (OpenAI): facts for the plan

Read from OpenAI's image generation guide, prompting guide, two model
pages and pricing page on 2026-12-11; the guide read again 2026-12-14
[S13100] (settings match; new lines carry that date). A fact
the pages do not state is "not found". Back to
[makers-picture.md](makers-picture.md).

## Use it for / avoid it for

- Use it for: edits with markup circles or sketches, transparent
  cut-outs, static SVG artwork, short GIFs, dense layout where you can
  raise `quality`, and large pictures (edge up to 3840).
- Avoid it for: Arabic lettering (not found on any OpenAI page), exact
  mask shapes (guidance only), anything that must stay pixel-identical
  (composite instead), and batch planning (pages disagree).

## Models and route

- `gpt-image-2.6-sunburst`: detailed work and edit accuracy.
  `gpt-image-2.6-flare`: smaller and fast; not a route in this pack.
  Text and image in, image out.
- Image API only: `POST /v1/images/generations` and
  `/v1/images/edits`. The model pages mark Responses, Chat Completions
  and Batch "Not supported"; the guide's Responses examples name 2.5.
- An organisation may need verification in the developer console first.
- Higgsfield lists Sunburst as `gpt_image_2_6`. A Flare id exists on
  the host; do not offer it.

## Fields that matter

- `quality`: auto, low, medium, high, xhigh, max (default auto).
- `complexity`: low, medium, high (omitted means high); no extra fee.
  Low for a focused edit; high for dense text and layout but it may
  change what you wanted kept. If small lettering is unclear raise
  `quality` before `complexity`.
- `size`: auto or WIDTHxHEIGHT; both edges multiples of 16, ratio 1:3
  to 3:1, edge at most 3840, 655,360 to 8,294,400 pixels. Recommended:
  1024x1024, 1536x1024, 1024x1536.
- `background`: auto, opaque, transparent (png or webp only).
- `output_format`: png, jpeg, webp, svg, gif.
- `moderation`: auto or low. `safety_identifier`: hashed user id, 128
  characters at most; replaces the deprecated `user`.
- On edits omit `input_fidelity`. No `reasoning.summary`.
- Streaming `partial_images` 0 to 3, each adds 100 output tokens; not
  allowed with svg or gif.

## Edits and references

- The first image is the one to change; the rest are references. The
  guide's example uses four. A hard maximum: not found (Higgsfield says
  16). Give each reference a role by number and say what must not
  change.
- Mask: guidance only, applies to the first image, same format and size,
  under 50 MB.
- Markup edit (Image API edits only): a transparent PNG with circles or
  sketches in the `markup` field, same width and height as the first
  image, under 50 MB, 16,777,216 pixels at most. Never combine with
  `mask`. Same token rates as other edits.

## SVG and GIF

- SVG: `n` 1, no streaming. Edits need a raster input. Static vector
  only: no scripts, external resources or embedded raster. Billed as the
  image model plus authoring tokens.
- GIF: `frame_count` 2 to 16 (default 9), `frame_duration_ms` 20 to 2000
  in tens (default 200). Higgsfield allows 64 frames; OpenAI's page says
  16, so plan to 16 on the direct route.

## Text rules from the guide

- Put required wording in quotes, say where and how often it appears,
  describe the type, spell odd words letter by letter, ask for no extra
  text, then check spelling and legibility.
- Stated limits: placement and clarity can fail; brand marks can drift;
  layout-heavy pictures are hard to place exactly; a complex prompt can
  take up to two minutes.

## Prices (standard, 2026-12-11, US dollars per million tokens)

- Image in 8.00 (cached 2.00); image out 30.00; text in 5.00 (cached
  1.25). Cached input applies to the Responses image tool only, not to
  edits.
- Batch rates appear on the pricing page, but the model pages say Batch
  is unsupported: do not plan on them.
- Per-picture cost depends on tokens for the size and quality. Not
  fixed from the pages; quote a range from OpenAI's calculator and say
  it is an estimate.

## Re-read 2026-12-14 [S13100]

- The guide names both Sunburst (detailed work) and Flare (fast
  iteration) under GPT-Image-2.6; both take `complexity`, markup edits,
  SVG and GIF. This pack still routes Sunburst only.
- `quality: low` is the draft setting; compare higher settings for a
  final. `jpeg` is faster than `png`; `output_compression` 0 to 100
  applies to jpeg and webp only.
- Transparent background needs `background: transparent` with png or
  webp. Above 2560 x 1440 the guide calls GPT-Image-2.5 sizes
  experimental; for 2.6 it states no such mark. Stay at or under 2560 x
  1440 for a client piece unless a test passed.
- The guide's limits list: latency up to 2 minutes, text placement and
  clarity, consistency of a recurring character or brand element,
  composition control. Each is a reason to test, not to promise.

## Settings by brief

Rule: set the cheapest `quality` and `complexity` that pass the accept
rows, and raise one field at a time.
Start: `quality` medium, `complexity` low for an edit; `quality` high,
`complexity` high for a dense layout; `low` and `low` for a first draft.
Depart when: small lettering is unclear (raise `quality` first, then
`complexity`); an edit changes what it should keep (lower `complexity`,
say what must not change, or composite the approved edit back).
Trap: raising `complexity` to fix text; it adds latency and unwanted
change and no fee, so the cost is rework. Trap: reading a preview for
alpha; decode the file. Trap: a size above the tested edge; the guide
marks high sizes experimental on a neighbour model. Trap: planning on
Batch rates the model pages do not support.

## Choosing

- Fits: an edit with a circled area (markup), a cut-out with alpha, a
  static vector draft, a dense layout with Latin lettering, a picture
  over 2048 on an edge.
- Does not fit: Arabic lettering (set it in layout; first run [the
  Arabic text test](../playbooks/arabic-text-model-test.md)), a
  pixel-exact product (composite), a new face from text (Soul 2.0),
  a 1,000-picture batch (price per picture is not fixed; get a quote
  from the calculator first).
- Near alternative and why not: Nano Banana 3 for an edit that needs a
  hard mask (black pixels kept); Seedream 5.5 for the cheapest clean
  pack shot at 2K. Side by side: [makers-picture.md](makers-picture.md).
