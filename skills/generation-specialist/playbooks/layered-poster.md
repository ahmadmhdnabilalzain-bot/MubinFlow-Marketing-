# Playbook: split a flat poster into layers and put it back

Verified: 2026-12-11

## Trigger

A finished flat poster, or a supplied photograph and badge, must be
edited by part: move a headline, swap a language, change a badge.

## Route

- Nano Banana 3 has a layer function: it splits a flat picture into 3 to
  6 full-canvas layers with the hidden background filled in, and a layered
  SVG function with live text [S31]. For a picture made from a Blender
  scene see [Blender scene, then render](blender-scene-then-render.md),
  step 5.
- Arabic and logos are never in the split: the renderer lays them
  ([rule](../frameworks/arabic-in-images.md)).

## Choosing

- Nano Banana 3 layers: a flat picture to edit by part.
- Rebuild in layout from the supplied files: any poster with a logo,
  badge or Arabic text; the safest route.
Near alternative: edit the flat file by hand; right for one small change
and nothing to translate.

## Steps

1. Rights check, before any file is opened: for every supplied
   photograph, badge, logo and font, ask who owns it and whether the
   licence covers editing and processing by a model. Write owner, licence
   and date. A file with no answer is left out, and a client's
   word that it is "ours" is not a licence [judgment]. Done when
   each file has a row.
2. Run the layer split on a copy. Keep the flat original untouched.
3. Arabic text: never take the model's text. Retype it in layout in an
   Arabic font; it goes through the Arabic gate (`LEDGER.md` 4me).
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
