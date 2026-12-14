# Nano Banana 3 (Google): facts for the plan

Read from Google's Gemini API model page, image generation guide and
pricing page on 2026-12-11, plus the Veo notes in the study of the same
date. A fact the pages do not state is "not found". Back to
[makers-picture.md](makers-picture.md).

## Use it for / avoid it for

- Use it for: exact-area edits (hard mask), transparent PNG, direct
  upscale, 4K and 8K output, up to 14 references, layered SVG, infographics
  where wording is given as text first.
- Avoid it for: Gulf-dialect lettering and right-to-left layout (not
  found), exact image counts (the model does not always give the number
  asked for), and any plan that needs a free tier (none).

## Model and route

- Model code `gemini-nano-banana-3`, stable, updated December 2026.
  Inputs text, image, video; outputs image and text.
- Routes: Interactions API (`v1beta/interactions`) and
  `generateContent`; several features need `v1beta`.
- Not supported: audio, code execution, context caching, function
  calling, structured outputs, Live API, Flex and Priority inference.
- The guide says use 3 for new projects over 2.1, 2, 2 Lite and Pro.

## Fields that matter

- `response_format`: `aspect_ratio`, `image_size` (1K default, 2K, 4K,
  8K), `background` (auto, opaque, transparent), `mime_type`. With no
  input image the shape is 1:1.
- `thinking_level`: minimal, medium (default), high. High helps dense
  layouts; 4K and 8K at high can take minutes, so set a client timeout
  of 300 seconds or more.
- `task`: `upscale` or `svg_layering`.
- `previous_interaction_id` carries follow-up edits. `temperature` and
  `top_p` are deprecated; never send `max_output_tokens`.
- Ratios: 1:1, 1:4, 1:8, 2:3, 3:2, 3:4, 4:1, 4:3, 4:5, 5:4, 8:1, 9:16,
  16:9, 21:9. Examples: 16:9 is 1344x756 at 1K, 2720x1530 at 2K,
  5440x3060 at 4K, 10880x6120 at 8K. No 0.5K tier.
- Positive wording works better than negatives: "an empty street",
  not "no cars".

## Edits and references

- 14 references in all: up to 10 objects held at high fidelity and up
  to 4 characters for resemblance. Video input for image generation is
  supported.
- Hard mask (v1beta): tag one input `base_image` and add a same-size
  binary PNG mask. Edits stay inside white; black is kept.
- Alpha: true RGBA PNG only; JPEG with transparent returns 400.
- Upscale: 1 to 14 images, image only (words give a 400), no ratio;
  sides 16 to 16,384 px, at most 8192x8192. Reaching 8K needs a 2K-class
  input, so go to 2K first from smaller. Each input costs 1,120 tokens.
- Layer decomposition (3 to 6 layers), object segmentation, depth and
  surface-normal maps, layered SVG (live text plus a flat PNG preview).
- Every image carries a SynthID watermark.

## Text and Arabic

- Stated: legible stylised text for menus, infographics, diagrams and
  marketing assets; write the wording as text first, then ask for the
  image. Best-performing languages include one non-Gulf locale (ar-EG).
- Gulf dialect and right-to-left quality: not found. Treat Arabic in the
  picture as unproven and proof by eye.

## Prices (standard, 2026-12-11, US dollars)

- Input 1.50 per million tokens; output 7.50 per million for text and
  thinking, 30.00 per million for images.
- Per image: 1K 0.0336, 2K 0.0504, 4K 0.113, 8K 0.3402. Batch halves
  these (1K 0.0168, 2K 0.0252, 4K 0.0567, 8K 0.1701).
- Search grounding: 5,000 free requests a month, then 14 per 1,000,
  capped at 1,500 a day. Free tier: none.

## Veo 3.1: refuse on the Gemini key

- Google's Gemini API page says the Veo 3.1 Preview models were shut
  down on 22 October 2026 and points to Gemini Omni Flash (read
  2026-12-11).
- The general-availability Veo models sit on Google's cloud platform,
  whose page lists pay-as-you-go as "not supported" (fixed quota or
  provisioned throughput), region us-central1, English prompts only,
  4, 6 or 8 seconds, 16:9 or 9:16, 24 fps; reference pictures need 8
  seconds; the lite model takes none; 4K on the full model only.
- So refuse any plan that calls Veo through the Gemini key, and say why.
  Offer a different video route from the video makers pack.

## Not found

How Arabic lettering renders (no test figure); input tokens one
reference costs in a generation; whether the `api-revision` header
used by older Gemini image models applies to 3.
