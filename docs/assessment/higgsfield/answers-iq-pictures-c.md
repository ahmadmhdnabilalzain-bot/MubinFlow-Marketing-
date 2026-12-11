# Answers: pictures and edits, part 3 (IQ1-6, IQ1-7, IQ1-8)

Same role, date, rules and credit rate as `answers-iq-pictures.md`.

---

## IQ1-6: Sahar Hospitality, the iftar tent

### Tool and mode

- Nano Banana 3, masked edit (the hard mask), through Higgsfield: tag
  the photograph as the base image and add a binary PNG mask of the
  same size. In this tool white means edit and black means keep. (The
  colours flip in other tools: Ideogram takes black to edit and white
  to keep, so the colour is read from the tool's page every time.)
  GPT Image 2.6's plain mask is guidance only and cannot protect the sign.
- Why not Seedream 5.5 or GPT markup: this is the narrow job of a hard
  mask. A designer's clone and heal pass in Photoshop is the non-AI
  fall-back for the cup.

### What the tool does to pixels outside the mask

Nothing it promises. The mask steers the edit, but the model returns a
whole new frame, and re-encoding can shift colour, grain and sharpness
everywhere. So I never use the returned frame whole.

### Method

1. Work at the photograph's own pixels: cut a patch around each target
   (face, cup) with margin, edit the patch, paste it back. The photograph
   keeps its size and I never upscale the whole file.
2. Mask: the face and the cup only, grown a few pixels and feathered
   narrowly. The sign is outside both masks with a clear margin; if the
   mask would touch the sign, I shrink it or paint it by hand.
3. Prompt: what stays (the sign, the table, the light, every other
   object), the one change (remove the person; remove the cup and show the
   tablecloth and table edge continuing), and what must not bleed in (no
   new person, no new cup, no text, no logo). One change each.
4. Composite only the masked patch from the output over the untouched
   original. Pixels outside the patch are the original's bytes.
5. Look for another competitor mark or stranger in the frame before
   delivery; the face is a privacy removal and the cup a brand removal.
6. Removing a stranger or a cup is background clean-up, not a claim, so
   no AI label is needed (labels are not needed for clean-up); provenance
   marks that the tool adds are kept, and the original and the edit are
   both stored.

### Proof the rest is untouched

- A difference image between the original and the final: zero change
  outside the two patches, shown with the patch borders marked.
- The sign cropped at 100 per cent from both files side by side, read by
  a person who reads Arabic.
- Hashes of the original; the masks, prompts and job ids on file.
- Accept rows: no trace of the face or cup; table and cloth continue
  naturally; the Arabic sign identical; no new object; edges of the patch
  invisible at 100 per cent; the photographer's file approved by the client.

### Estimate

Nano Banana 3 at 2k, USD 0.0504 a picture (Google pricing, 2026-12-11);
two patches, two attempts each: four pictures, about USD 0.20. The host
quote for the exact request comes first, with its date.

---

## IQ1-7: Liwan Tours, layers from a flat poster

### Tool

- Seedream 5.5 layer decomposition, through BytePlus's API (the maker's
  route): `layer_decomposition: true` with exactly one input, the
  2,400 x 3,000 px PNG (inside the 512 to 6,000 px limit and under
  30 MB). It returns a base image plus up to 99 PNG layers, each with a
  z-index, bounding box, name and description. Whether Higgsfield exposes
  this field: not found. Second route: Nano Banana 3 layer decomposition
  (3 to 6 layers) or its `svg_layering` task.
- Fields: `max_images` 2 to 100 (default 30); I set it near 12 so the
  held quota is small and unused images are refunded;
  `text_recognition` on, which returns the text, a font match and a
  colour for regular text. Not with `background`; `size` takes a tier or
  `auto` only. One failed layer fails the whole request.

### Cost logic and limits

- Input image USD 0.008; each output image is priced by pixels: up to
  about 2.6 million px USD 0.020, up to about 4.62 million px 0.035, up to
  8.29 million px 0.079 (BytePlus, 2026-12-11). The poster is 7.2 million
  px. Whether each layer is priced at the poster's size: not found, so I
  quote the worst case: max_images 12 at 0.079 held, USD 0.95, plus 0.008
  input, then the refund of unused ones. I run once and read the bill.
- Limits: one input; PNG or JPEG; 50 images a minute rate limit; no
  `background`; failure of one layer fails all.

### What I cannot promise about the text

- That the text comes back as live, editable type. It comes back as a
  raster layer, with recognised text, a font match and a colour only for
  regular type; artistic or handwritten type is not recognised.
- That the recognised text is exact (spelling, kerning, digits). A person
  checks it against the poster.
- That the photograph layer is clean under the badge and the text: the
  model fills what it cannot see, so those areas are invented. The
  designer checks them and masks or repaints.
- That a layer edge is crisp at 100 per cent (alpha is not guaranteed).

### Building and checking Arabic and Russian

1. Ask the client first for the original photograph and badge artwork;
   decomposition is a rescue of a lost file, not the better route.
2. Photograph and badge layers are used as they are. Text layers are
   discarded as pictures and the words are retyped in layout.
3. Arabic: the Arabic editor's translation, the `arabic-brand-sheet`'s
   typeface and digit family, layout mirrored for right to left (not the
   photograph, the badge or any logo), right aligned, no letter-spacing;
   [attested-usage check pending] for the offer line. Words set in layout,
   never by a model.
4. Russian: a Russian reader supplies and proofs the text; a typeface with
   full Cyrillic coverage; text length can differ, so each text box is
   re-set rather than squeezed. Cyrillic in a picture model is not found
   in the pack, so none is asked of a model.
5. Checks: every string matches the approved translation letter by letter
   at full zoom, read by a native reader of each language; direction right
   to left for Arabic with Latin names and numbers in order; no stray
   remnant of the English in the photograph layer; the badge is
   unchanged; the three versions line up on one grid; export size equals
   the original.

---

## IQ1-8: Dunes Fitness, one photo, three canvases

### Decision: extend and crop, not regenerate

The coach is a real person with a real logo. Regenerating a picture of
him at a new ratio would redraw his face, hands and the logo and the
ledger rule is one master with crops or extensions (4df). So:

- 1:1 tile: crop from the 4:5 original (1080 x 1350 to 1080 x 1080). No
  generation, no cost.
- 9:16 story: extend the canvas top and bottom (1080 x 1350 to
  1080 x 1920: 570 px of new pixels in total).
- 21:9 banner: extend left and right (to about 3,150 x 1,350: about two
  thirds of the width is new). That is a lot of invented background, so the
  coach sits to one side and the new space carries the words.
- Tool: Higgsfield Outpaint (ratios to 21:9; the cost can be quoted
  free with `get_cost` true). The original photograph is composited back
  over the result so his pixels are the original's. FLUX.2 Pro Outpaint
  is the second route.
- If the original frame cuts the legs or a hand at the very edge, an
  extension must invent his body. Then I change the shot: a design panel
  or a crop, not an invented limb.
- Consent: he is a real person; his written consent must name AI editing
  of his picture, the platforms and the term. Held before any edit.

### What I check at each edge and round the key parts

- The seam: no line, no luminance step, grain and noise match, the
  floor or ground continues at the same horizon and perspective.
- No second shadow, no duplicate or cloned limb, no half-drawn person or
  object where the old edge was.
- Face: unchanged pixels, same expression, no sharpening or smoothing.
- Hands: both visible hands count five fingers, nothing joined to a prop,
  unchanged from the original.
- Logo on the chest: letter shapes and colour equal the original at 100
  per cent. If a model touched it, the real logo is composited back.
- A person looks at each canvas at full size before it is accepted.

### Where words and the logo stay clear in the story

The top and bottom of a 9:16 story are covered by the platform's
interface. Keep the logo and the words inside the middle band, about 14
per cent below the top and 20 per cent above the bottom [judgment; the
dated figures come from `platform-specs`]. The chest logo stays as shot;
any new brand mark goes in the clear band, not on the coach.

### Cost of the three

- 1:1: crop, 0.
- 9:16 and 21:9: two outpaint runs; price not found in the pack, so I get
  `get_cost` for each, dated, before any run. As a rough fall-back,
  GPT Image 2.6 edit at 1.75 credits (S35, 2026-12-10), two attempts each
  for the two canvases, is 7 credits, about USD 0.34. A re-make at a new
  ratio is a stated fall-back only, never the first move, and counts as a
  new attempt.
