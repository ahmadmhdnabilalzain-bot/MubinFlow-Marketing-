# Playbook: split a flat poster into layers and put it back

Verified: 2026-12-11

## Trigger

A finished flat poster, or a supplied photograph and badge, must be
edited by part: move a headline, swap a language, change a badge.

## Route

- Higgsfield lists `image_decompose` (modes `granular`, `standard`):
  one picture into layers. Price and size limits: not found, so quote
  first (2026-12-10, `docs/benchmarks/higgsfield/
  image-tools-and-studios.md`).
- Seedream 5.5 `layer_decomposition: true` on the maker route: one
  input, 512 to 6,000 px, `max_images` 2 to 100, not with
  `background`; one failed layer fails the request.
  Whether Higgsfield exposes this field: not found. Do not promise
  it.

## Choosing

- Higgsfield `image_decompose`: a flat poster to edit by part; quote
  first, price not found.
- Seedream 5.5 layer decomposition on the maker route: only if the host
  exposes it, which is not found; do not promise it.
- Rebuild in layout from the supplied files: any poster with a logo,
  badge or Arabic text; the safest route.
Near alternative: edit the flat file by hand; right for one small change
and nothing to translate.

## Steps

1. Rights check, before any file is opened: for every supplied
   photograph, badge, logo and font, ask who owns it and whether the
   licence covers editing and AI processing. Write owner, licence
   and date. A file with no answer is left out, and a client's
   word that it is "ours" is not a licence [judgment]. Done when
   each file has a row.
2. Run the split on a copy. Keep the flat original untouched.
3. Arabic text reading: `text_recognition` returns text, font match
   and colour for regular text only. No tool in the pack is found
   to read Arabic from a picture: write "not found" and have the machine Arabic
   check and the reader panel read each line letter by letter. Retype
   Arabic in layout in an Arabic font; never take the model's text.
4. Photograph, badge and logo are never mirrored, redrawn or
   regenerated: put the supplied file back on its own layer. Only
   text is mirrored for a right-to-left version.
5. Check the layers put back together equal the flat poster: stack
   in `z_index` order at the original size, subtract from the flat
   original, and inspect the difference image. Done when the
   difference is zero or each remaining patch is named and
   accepted by `viewer-frames`. Hash the original and the stack.
6. Look at each layer's alpha edge at 100 per cent on white and on
   black for fringes and halos. Alpha is not guaranteed: a layer
   without a clean edge is cut again by hand.
7. Export size equals the original. Log files, hashes, model, field
   values and date.

## Rows the accept list holds

- Every file has a licence row. Arabic lines read back by `arabic-check`.
- Recomposite equals the flat poster. No fringe at 100 per cent.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
