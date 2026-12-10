# Other picture models

Verified: 2026-12-10

Read this for Recraft V4.1, Qwen Image 3, Ideogram 4.0, Z-Image Turbo
and Grok Image 2.0. Limits are from the product's table read
2026-12-06 [table][unverified]; family blurbs from the index [S13].

## Recraft V4.1 (four forms)

- `recraft/v4.1/text-to-image` (1K), `.../pro/text-to-image` (2K),
  `.../utility/text-to-image` (1K), `.../utility/pro/text-to-image`
  (2K) [table]. The index: RGB palette and background controls
  [S13]. Palette and background fields are not sent by the adapter.
- Utility forms: cleaner, flatter, front-facing, predictable, for
  product shots and mockups; vector forms for logos and icons
  [S24]. Connector `colors` up to ten `#RRGGBB`, and
  `background_color` [S24].
- Console rate exact at about USD 0.035 for the plain 1K form [table].
- Use for brand-palette work, icons, flat product renders on a
  chosen colour, social tiles. Not for faces.

## Qwen Image 3

- `alibaba/qwen-image-3/text-to-image` and `/edit` (edit takes one to
  three references; "optional prompt reasoning" per the index)
  [S13][table]. 1k or 2k; ten ratios incl. 21:9; `seed` [table].
- Good for edits that must follow instructions; cheap (from about USD
  0.04).

## Ideogram 4.0

- `ideogram/v4.0`: prompt, ratio (23 values), one image reference,
  selectable rendering speed [S13][table]; exact rate about USD 0.03.
- Known for in-picture lettering: the first model to try for English
  headline art, still checked letter by letter [judgment].

## Z-Image Turbo

- `z-image/turbo`: 1k or 2k, ten ratios, `seed`, optional prompt
  enhancement; exact rate about USD 0.015 [S13][table]. Use for rapid
  exploration, mood boards and backgrounds.

## Grok Image 2.0

- `xai/grok-imagine-image-2.0`: generate and edit, up to ten
  references, 1k and 2k, ratios incl. auto [S13][table]; from about
  USD 0.04.

## Craft

1. Use the cheap models to explore wording and composition, then
   re-make the winner on the finishing model with its references.
2. Never mix reference counts across models: each has its own limit.
3. Seeds do not transfer across models.
4. If the brief needs a transparent background, these developer
   pages give no field: use a cut-out step or a model that lists one
   (connector GPT Image and Seedream list `transparent`) [S24].

## Failure modes

- Over-long prompts on small models are partly ignored: keep to one
  subject and one setting [judgment].
- Text artefacts on all models other than Ideogram and the GPT
  family.
- Edit drift on faces: prefer a model whose purpose line says it
  keeps untargeted content (the connector's Seedream note) [S24].
