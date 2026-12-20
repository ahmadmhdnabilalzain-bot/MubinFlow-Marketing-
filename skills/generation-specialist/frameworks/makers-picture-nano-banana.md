# Nano Banana 3: facts for the plan

Verified: 2026-12-20

The one picture model of this pack, called through fal (`LEDGER.md` 4qi,
4ud). Fields are read from the typed endpoints in code
(`packages/media-gen`, read 2026-12-18) [S31]; the maker's prompting
advice is Google's guide [S3]. A fact the pages do not state is "not
found". Back to [makers-picture.md](makers-picture.md).

## Use it for / avoid it for

- Use it for: a photographic still, an exact-area edit (hard mask), a
  transparent PNG, a direct upscale, 4K and 8K output, up to 14
  references, a layer split, a layered SVG draft [S31].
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

- Up to 14 references: up to 10 objects held at high fidelity and up to 4
  characters for resemblance [S3].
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

## Choosing

- Fits: a pack shot edit that must leave the rest alone, a cut-out with
  true alpha, a layered vector draft, a very large print picture.
- Does not fit: Arabic or a logo in the picture, and a plan that needs a
  set count of images. Job list: [makers-picture.md](makers-picture.md).
