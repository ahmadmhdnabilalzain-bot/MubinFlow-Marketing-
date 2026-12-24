# Nano Banana 3: facts for the plan

Verified: 2026-12-20

One of the three picture models of this pack (`LEDGER.md` 4zm), called
through fal (4qi). Fields are read from the typed endpoints in code
(`packages/media-gen`, read 2026-12-18) [S31]; the maker's prompting
advice is Google's guide [S3]. A fact the pages do not state is "not
found". Back to [makers-picture.md](makers-picture.md).

## Use it for / avoid it for

- Use it for: a photographic still, an exact-area edit (hard mask), a
  transparent PNG, a direct upscale, 4K and 8K output (stills for print
  only; films stay 1080p at most, 5ay), up to 14 references, a layer
  split, a layered SVG draft [S31].
- Avoid it for: any Arabic or logo in the picture
  ([rule](arabic-in-images.md)), exact image counts (the model does not
  always give the number asked for) [S3].

## The eight functions [S31]

- Generate: `prompt` (up to 50,000 characters), `resolution` 1K (default),
  2K, 4K or 8K, `thinking_level` minimal, medium (default) or high,
  `aspect_ratio` (auto, 21:9 to 9:16, 4:1, 1:4, 8:1, 1:8), `background`
  auto, transparent or opaque, `output_format` png (default), jpeg or
  webp, `num_images` 1 to 4, `seed`.
- Edit: the same fields with `image_urls`, an optional `mask_url`
  (white edits, black is kept), and a `video_url` or `pdf_url` as input.
- Upsample: 1 to 14 images to 2K, 4K or 8K; reaching 8K from a small
  input needs a 2K-class source, so go to 2K first.
- Layers: a picture split into 3 to 6 layers; segment; dense perception
  (depth and surface maps); SVG layering; video to image.

## Fields that matter

- Positive wording works better than negatives: "an empty street", not
  "no cars" [S3].
- High thinking helps dense layouts; 4K and 8K at high can take minutes,
  so allow a timeout of 300 seconds or more [S3].
- Alpha: ask for a transparent background in a format that carries it
  (png, webp); check the decoded alpha, not the preview [S3].
- Ratio and size are fields, never prompt words.
- Every image carries a SynthID watermark [S3].

## Edits and references

- Up to 14 references [S17630]. An older page split them into 10 objects
  and 4 characters [S3]; Google's new guide does not repeat it, so treat
  the split as unconfirmed. At 14, small details slipped in a test
  (reported) [S17633].
- Hard mask: one base image and a same-size binary mask; edits stay inside
  the white [S3].
- Say what changes and what stays exactly the same; check the rest of the
  frame afterwards, and composite the approved edit back onto the
  original where pixels must not move.

## Settings by brief

Rule: take the lowest `resolution` and `thinking_level` that pass the
accept rows; go up one step at a time.
Start: 2K, medium for a clean pack shot; high for a dense layout; 1K and
minimal for a first look.
Depart when: the edge must be 4K or 8K (allow the long timeout, and reach
8K by 2K then upsample); a cut-out must keep alpha.
Trap: a negative prompt; a JPEG with transparency; an 8K upsample from a
small input; counting on the exact number of pictures asked.

## fal parameters (read 21 Dec 2026)

Official means fal's page [S17631] unless another source is named.

- Endpoints: `google/nano-banana-3` (text to image), `/edit`, `/upsample`,
  `/layer-decomposition`, `/svg-layering`, `/segment`, `/dense-perception`,
  `/video-to-image`. Priced by token; read the live price from the
  Platform API pricing endpoint before a batch, and show no price to
  a client.
- `resolution`: 1K default on generate, edit, SVG and video-to-image; 2K
  default on upsample, layers, segment and perception. Draft at 1K; 4K and
  8K only after the layout is approved. 8K 16:9 is 10880 by 6120; an 8K
  PNG is about 100 MB, a JPEG about half.
- `aspect_ratio`: `auto` and 14 fixed ratios, 8:1 to 1:8. Check the
  returned width and height against the tier set. A test saw portrait
  files with 16:9 set (reported) [S17633].
- `thinking_level`: minimal, medium, high. Our code's default is medium,
  high for layers and depth maps [S31]; fal's page advises high for those
  and for segment runs of several objects.
- `background` transparent needs `output_format` png and gives a true RGBA
  PNG. Full-range alpha allows a soft contact shadow if asked for.
- `limit_generations` is on by default: one image a round, any count in
  the prompt ignored, at a possible cost to quality.
- `mask_url` (edit): lossless binary PNG, the EXIF-oriented size of the
  first of `image_urls`; white (above 127) can change, black stays. Check
  phone photos' orientation first.
- `image_urls`: up to 14 on upsample and SVG layering; edit takes images,
  or a `video_url` or `pdf_url` (15 MB each; video also a YouTube link).
  Pass an output back as the first image to continue a thread.
- Upsample has no prompt; 1 to 14 images, one result each in order; an
  8K target needs a 2K-class input.
- Layers: `num_layers` 3 to 6 or a `layers` list (it wins); the inpainted
  background is index 0; match the output ratio to the source to avoid
  spatial drift. Segment: `placement` original or centred; a
  `marked_image_url` with a drawn box separates look-alike products.
- `system_prompt` steers the look a whole line shares. `enable_web_search`
  and `enable_image_search` ground a request in the web; check figures.
- Queue: use the queue with a webhook for batches; a crashed request is
  re-run up to 10 attempts; `X-Fal-Request-Timeout` sets a deadline;
  output links expire: copy approved files out.

## Google's developer guide (read 24 Dec 2026)

Only what the sections above do not already say [S17640].

- Transparent request: never write "checkerboard" or "white
  background" in the prompt, and never pair it with JPEG. When cutting
  a sprite sheet apart, treat alpha below 16 as empty.
- Layers in one request: ask for layer 0 as an opaque backdrop and
  layers 1 onward as transparent, each at its exact canvas place and
  scale ("do not re-centre, enlarge or crop any layer"). Leave
  `background` unset so layer 0 stays opaque.
- Hard mask: the base picture is between 512 by 512 and 2K, no
  narrower than 8 to 1, and the mask has at least one white pixel;
  otherwise the call is refused.
- Marking what to take out: send the clean original as image 1 and a
  copy with a red box as image 2, so the red ink never reaches the
  result.
- Upscale turn: no words and no aspect ratio; an 8K target starts from
  2K or larger.

## Choosing

- Fits: a pack shot edit that must leave the rest alone, a cut-out with
  true alpha, a layered vector draft, a very large print picture.
- Does not fit: Arabic or a logo in the picture, and a plan that needs a
  set count of images. Job list: [makers-picture.md](makers-picture.md).
