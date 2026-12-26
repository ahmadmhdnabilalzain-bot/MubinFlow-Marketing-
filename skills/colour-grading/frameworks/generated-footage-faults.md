# Generated-footage faults and cures

Read when a shot made by a model looks wrong in colour or tone. Name
the fault first, then follow the cure. The model's own faults (hands,
text, anatomy) belong to the generation specialist and the quality
reviewer; this file covers what the grade can touch.

## Catalogue

### Waxy skin
- Sign: skin has no pore texture; highlights are soft and even; the
  face looks laminated.
- Measure: the face sample has very low spread in luma (little local
  variation) next to a sharp eye or hair edge [judgment].
- Cure: do not sharpen skin (it makes edges ring). Add fine grain at
  1 to 2 per cent over the whole frame; lower saturation in the skin
  sector by 3 to 5 per cent; add a little local contrast to the face
  with a mask, low radius. Stop when the face reads as skin on a
  phone at arm's length.
- Grain does not make pores. The true cure is texture from a better
  source: a retake at native resolution without a smoothing upscale, or
  a skin-texture plate from your composite pass.
- If it stays waxy: refuse the shot to the generation specialist with
  the sample; a stronger grade only paints over it.

### Banding
- Sign: stepped bands in a sky, a wall, a soft background or a
  vignette. Banding is rounding to the nearest available level, and 8
  bits per channel has few levels [S14].
- Steps already in an 8-bit source stay; a higher working depth only
  stops the grade making new ones. Smooth the source first (the
  `deband` filter in the draft engine, or a dithered gradient in the
  finisher), then grade, then add grain [S8][judgment].
- Cure: work above 8 bits where the engine allows; keep the curve
  gentle across gradients; add 1 to 2 per cent grain before the final
  encode so the encoder keeps the dither; avoid a vignette that
  stretches a flat sky; raise the delivery bitrate within the
  platform's recommendation [S3].
- Check: the histogram shows comb gaps after a large stretch; look at
  the shot on a phone at full brightness.

### Flicker
- Sign: brightness or colour pulses from frame to frame in a shot
  that should be steady.
- Measure: the frame-to-frame change in mean luma. Flag a shot when
  its deviation exceeds 1.5 per cent of range [judgment].
- Cure: set one fixed correction for the whole shot; no automatic
  balance on a clip; a temporal smoothing of exposure; temporal noise
  reduction before any lift. If it persists, refuse to the generation
  specialist: the next attempt may be steady.

### Drift inside a shot
- Sign: the white point or exposure slides over the shot's seconds.
- Cure: key the correction at the start and the end of the shot and
  let it ramp; check three frames (start, middle, end).

### Shot-to-shot mismatch
- Cause: each shot is a separate generation with its own white point
  and contrast, even from one prompt.
- Cure: match to the hero by the match-shots playbook; do not let
  every shot be matched on mean colour alone, because that erases
  true colour differences between scenes.

### Over-saturated, plastic colour
- Sign: reds and greens beyond what the brand or the real object has.
- Cure: pull saturation by shot, then in the offending hue sector;
  check the product against its reference (keep-the-product-true).

### Compression blocks in shadows
- Cure: do not lift; if a lift is unavoidable, denoise first at the
  source resolution, then lift by no more than 10 per cent of range
  [judgment].

## When to stop grading and refuse

Refuse the shot (do not grade it) when the cure needs more than three
corrections, when the fault moves with the subject, or when the shot
shows a model fault. Send: shot id, the fault named above, the
measure, and the clean reference. Done when the maker can act at once.

## Failure modes

- Sharpening a waxy face.
- A deflicker tool run on a shot with a real light change.
- Hiding banding with heavy grain: it becomes a visible texture.

## Choosing

- A fault the grade can touch (flicker, banding, a drift in white,
  a flat level): name it, apply its cure, re-measure. Not a refusal:
  it costs a generation.
- A fault the grade cannot touch (waxy skin, wrong product, a card in
  frame): refuse to the maker with the measure. Not a heavy grade.
- Two faults on one shot: cure the one that affects the others first
  (levels, then balance, then the rest). Not in the order seen.
- A shot that was accepted but fails later: re-read it against its
  accepted reference. Not a new reference.

Traps: curing banding with grain that the platform will smooth away;
treating a card inside a generated shot as a reference.

Reopen if: the model or the cure changes.
