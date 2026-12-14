# Pictures with Nano Banana

Verified: 2026-12-14. Pages: [S13][S3][S7][S15][S2]. Nano Banana 3
(`gemini-nano-banana-3`) was released on 8 December 2026 [S15].

## Models

- Nano Banana 3, `gemini-nano-banana-3`: 1K, 2K, 4K and 8K; native alpha;
  layers; segmentation; dense perception maps; upsampling; layered SVG;
  mask editing; Web and Image Search grounding; up to 14 references
  [S13].
- Nano Banana 2.1, `gemini-nano-banana-2.1`: 1K, 2K, 4K; better
  typography and multi-turn consistency; Image Search grounding; the
  product's picture model today [S13][S2].
- Nano Banana 2, `gemini-3.1-flash-image`, adds 512 px; Nano Banana 2
  Lite, `gemini-3.1-flash-lite-image`, is cheapest and fastest but not
  made for many references or multi-turn editing; Nano Banana Pro,
  `gemini-3-pro-image`, targets studio 4K and precise text; Nano
  Banana, `gemini-2.5-flash-image`, shuts down 15 March 2027 [S2][S15].
- Imagen is shut down [S13][S15]. All pictures carry SynthID [S13].

## Request

`interactions.create` with `model`, `input` (text and up to 14 images),
`response_format` `{"type":"image","aspect_ratio","image_size",
"mime_type","background"}`, and `generation_config.thinking_level` [S13]
[S17]. Output arrives as image content blocks inside `model_output`
steps; several blocks can come in one answer [S13].

- Aspect ratios: 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, and
  on 3, 2.1 and 3.1 Flash also 1:4, 4:1, 1:8, 8:1 [S13][S17].
- Sizes by tokens: 1K 1,120; 2K 1,680; 4K 3,780; 8K 11,340 (Nano Banana
  3 only) [S13]. Prices: `prices-and-quotas.md`.
- The page's size table gives 16:9 at 1K as 1344x756, 9:16 as 756x1344
  and 1:8 as 352x2816; the product's table has 1376x768, 768x1376 and
  384x3072, so one of them is for a different model: measure a 1K file
  from `nano-banana-2.1` before cutting to exact pixels [S13].
- `thinking_level`: `minimal` or `medium` for quick drafts at 2K,
  `high` for dense layouts and occlusions [S13].
- Native alpha, layers and the rest need `v1beta` and Nano Banana 3 [S13].

## Nano Banana 3 facts from its model page [S22]

- Inputs text, image and video; outputs image and text; input limit
  131,072 tokens, output 65,536.
- Thinking levels `minimal`, `medium` (default), `high`; omit
  `max_output_tokens` on image calls: it does not cap image tokens and
  can cause failed requests [S22][S26].
- `generation_config.image_config.task`: `"upscale"` and `"svg_layering"`;
  masked edits use `ImageMetadata` with `reference_type` `base_image`
  and `mask` [S22].
- Not supported: structured outputs, function calling, code execution,
  context caching, URL context, Maps grounding, flex and priority.
  Supported: Google Web and Image Search grounding, Batch [S22].

## Alpha transparency (Nano Banana 3)

- `response_format.background`: `auto` (default; PNG if transparent, JPEG
  if opaque), `transparent` (PNG only; JPEG returns 400
  INVALID_ARGUMENT), `opaque` [S13][S17].
- Describe only the subject; "white background" or "solid background"
  words leave light or dark fringes. For glass or smoke say "semi-
  transparent in the alpha channel" [S13].
- Treat alpha under 16 as empty when cropping; check minimum and maximum
  alpha, not just PNG mode [S13].
- Alpha stores coverage not refraction: re-light glass on a matching
  backdrop [S13].

## Layers, masks, upscale (Nano Banana 3)

- Layer decomposition: 3 to 6 full-canvas PNG layers; Layer 0 the
  inpainted background, the rest transparent. Name each layer, match
  `aspect_ratio`, use `high` thinking for dense layouts, forbid
  re-centring or cropping [S13].
- Segmentation to transparent RGBA; dense maps for segmentation, depth
  and normals [S13].
- Hard mask editing: edits only inside the white pixels of a binary PNG
  mask [S13].
- Upsampling: 1 to 14 images to 2K, 4K or 8K, each input costing 1,120
  tokens [S13].
- Layered SVG with a flattened PNG preview [S13].

## Output sizes for Nano Banana 3 (page table read 2026-12-14) [S14623]

The first tab of the page's table (Nano Banana 3) gives, for the shapes
the agency uses, width by height at 1K, 2K and 4K:

| Ratio | 1K | 2K | 4K |
|-|-|-|-|
| 1:1 | 1024x1024 | 2048x2048 | 4096x4096 |
| 4:5 | 895x1120 | 1817x2272 | 3634x4544 |
| 9:16 | 756x1344 | 1530x2720 | 3060x5440 |
| 16:9 | 1344x756 | 2720x1530 | 5440x3060 |
| 21:9 | 1493x640 | 3061x1312 | 6122x2624 |

Tokens are 1,120 at 1K, 1,680 at 2K, 3,780 at 4K and 11,340 at 8K for
every ratio. Tiers are set by pixel area, not by UHD sizes, so 16:9 at
8K is 10880x6120. Other models have their own tabs; the earlier
mismatch with the product's table (1376x768 and 768x1376 at 1K) is
therefore the other model's row, not an error. Input limits: each side
16 to 16,384 px, at most 8192x8192 in total, ratio between 1:8 and 8:1.
By default the output matches the input image's size, else 1:1.

Reels and Stories at 9:16 1K are 756x1344: below the 1080x1920 the
platforms want, so ask for 2K (1530x2720) and scale down, never up
([platform specs](../platform-specs/SKILL.md)).

## Choosing

- A picture for a feed post (4:5): 2K, `medium` thinking; 4K only for a
  print or hero use that the brief names.
- A first frame for an Omni film: 2K at 9:16 or 16:9, checked by eye
  before passing it on.
- A product cut-out: the real photograph, composited; Nano Banana 3
  alpha only for concept work.
- Dense layouts, text and occlusions: `high` thinking; everything else
  `minimal` or `medium`, which cost less time.
- Arabic lettering in the image: never the model's; set it as live text
  ([Arabic and Gulf](arabic-and-gulf.md)).
- Many images to cut to pixels: measure a real file from the model you
  call before cutting, because the tabs differ.

## Use in the product's work

- First frame for Omni: make the still at the target ratio at 2K, check
  it, then pass it; the film inherits the still's faults (`omni-
  prompting.md`) [judgment].
- Reference sheet: up to 14 references mix into one picture; give each
  a role in words [S13].
- Product cut-out: transparent output for the real product shot is not a
  substitute for the real photograph; for a client's actual product,
  composite the real photo [judgment].
- Rights: `terms-and-rights.md`. Arabic lettering: `arabic-and-gulf.md`.

## What to check on each picture [judgment]

Hands and fingers; logos and labels; Arabic and English letters; edge
fringes on transparent cuts; shadows that do not match the light; teeth
and eyes; extra or missing items against the brief; repeated texture.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

Re-read 2026-12-14 [S17419][S17411]:

- Do not send `max_output_tokens` to image models; it can fail the
  request [S17411].
- 512px exists only on Gemini 3.1 Flash Image, 8K only on Nano Banana
  3 [S17419].
- Up to 14 reference images; more is refused [S17419].
- Every image carries a SynthID watermark; do not promise a client a
  mark-free file [S17419].
- Text in images is legible but check every letter, Arabic included.
