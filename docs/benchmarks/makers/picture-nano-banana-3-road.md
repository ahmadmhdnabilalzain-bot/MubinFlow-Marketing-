# Nano Banana 3 on fal: fields, outputs and prices

Read 2026-12-24 (5aw). Sources: fal's eight endpoint pages and Google's
image generation docs.

## Fields on fal

- Official: eight endpoints: generate, edit, upsample,
  layer-decomposition, svg-layering, segment, dense-perception,
  video-to-image.
- Official: prompt 3 to 50,000 characters; system_prompt on generate,
  edit, svg-layering and video-to-image.
- Official: num_images 1 to 4 and seed; limit_generations is on by
  default, one picture a prompting round.
- Official: aspect auto or 14 ratios to 8:1 and 1:8; resolution 1K
  (default), 2K, 4K, 8K by pixel area; 16:9 at 8K is 10880x6120.
- Official: image_size sets exact pixels, 512x512 to 2048x2048 in all,
  on edit, over resolution and ratio.
- Official: background auto, transparent or opaque; transparent needs
  PNG.
- Official: thinking_level minimal, medium (default), high; high for
  dense text, layouts and layers.
- Official: web search and image search grounding off by default.
- Official: edit takes image_urls (first is the base when mask_url is
  given), video_url (15MB) or pdf_url; the mask is a lossless PNG of the
  base's size.
- Official: video-to-image needs video_url; image_urls are optional.
- Official: upsample takes 1 to 14 pictures, no prompt, 2K to 8K; 8K
  needs a 2K input, so go 2K first from smaller.
- Official: layer-decomposition returns 3 to 6 full-canvas layers,
  background first; name each layer and use high thinking.
- Official: segment cuts named objects, in place or centred;
  dense-perception returns instance, depth or normal maps.
- Official: svg-layering returns editable SVG and a PNG preview, with
  up to 14 references.
- Official: `image_size` cannot go with `mask_url`; temperature, top_p and
  max_output_tokens are not for image calls.
- Official: upscaling inputs are 16 to 16,384 px a side, at most
  8192x8192, shape 1:8 to 8:1.
- Official: for a perception map say what to predict and how to code it
  in colour (flat solid colours, black rest), and ask for PNG.
- Official: say how to treat mirrors, glass, pictures within the picture
  and things in the way; name objects by box or point where words fail.

## Transparency, layers and cutouts

- Official: do not mention checkerboard, white or solid backgrounds in a
  transparent request; say "isolated on a transparent background".
- Official: say how alpha behaves for glass, smoke and soft shadows.
- Official: treat alpha under 16 as empty; check minimum and maximum
  alpha before trusting a PNG as transparent.
- Official: a die-cut sticker needs a named white border and margin.
- Official: keep the source aspect for layers, name the hidden parts to
  restore, and group small props.
- Official: render editable text separately from raster layers.
- Official: blend a decomposed background only inside the removed
  area's mask if untouched pixels must be exact.
- Official: for one of many similar things, send a marked copy as image
  2 and the clean original as image 1.
- Owner: stage 2: props, effects and the title on a transparent ground.

## Safety and limits

- Official: safety_tolerance 1 (strictest) to 6, default 4 on fal.
- Official: all pictures carry a SynthID watermark.
- Official: the number of pictures asked for is not always returned.
- Official: web search cannot use real pictures of people.
- Official: check generated dates and figures before publishing.
- Official: allow 300 seconds or more for 4K, 8K and many layers.
- Official: fal bills tokens: USD 1.764 per million input, 8.823 per
  million text or thinking output, 35.294 per million image output
  (about 0.040 at 1K, 0.133 at 4K).
- Official: fal's result links expire; copy approved pictures at once.
- Owner: size: films are made and delivered at 1080p and 720p only;
  nothing is enlarged past 1080p, whatever the maker offers.
- Official: every picture also carries C2PA content credentials.
- Official: Google direct charges USD 0.0336 at 1K, 0.0504 at 2K, 0.113
  at 4K and 0.3402 at 8K; we pay fal's token price.
