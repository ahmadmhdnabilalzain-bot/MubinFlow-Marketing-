# Recipe: the piece types we are asked for

Verified: 2026-12-10

One row per piece type: the model and mode, the settings, the shape
of the spec, the checks. A row is a starting route, never a prompt: the
words come from the [method](prompt-method.md) (intent, beats, shot
spec, grammar), and a row names only the dialect. The long forms are in
the recipes beside this file; the bar is
[sample patterns](sample-patterns.md).

## Real product, short vertical ad (9:16, 10 to 20 s)

- Seedance 2.5 `omni_reference`: 1080p, no draft, bitrate
  high, sound on; roles for every reference; one beat per 3 to 5 s.
- Check: the product against the plate in the first and last frame of
  each beat; composite the true packshot if a label must be read.

## Brand film (30 to 45 s, six to nine shots)

- Happy Wan 1080p, ratio set in the field; plan, design, camera rules,
  numbered shots with cut cues, sound. No proof shot: the first shot is a
  delivery shot.
- Fallback: a chain of 20 to 30 s Seedance 2.5 shots from one set of
  accepted anchors, cut by our edit code.

## Presenter or spokesperson (15 to 30 s)

- Still plus voice file: Intone, or a still film plus Sync Lipsync 3.
  Voice from ElevenLabs direct. Check mouth, teeth, hands. Consent on
  file for the face and the voice.

## Animated short or explainer (10 to 30 s)

- Style lock line, "keep the same X throughout", beats with times:
  Cinema Studio 4.0, MAGI-2, MiniMax H3 (paper cut-out), Kling 4.0
  (engine look). Words and marks set in code. See `motion-design`.

## Venue film or walk-through

- Property Studio flow for generated clips; a real-photo start frame
  with Kling 3.0 Turbo for a drone-style walk. Mark it as illustration.
  Never invent rooms the venue does not have.

## Portrait or campaign still

- A new photoreal person: Soul 2.0; the same person later: `soul_id` or
  Seedream 5.5 sheet. Otherwise GPT Image 2.6 at high.

## Poster or packaging picture with words

- Picture from GPT Image 2.6 with empty space; the designer sets the
  words (Arabic and English). Ideogram only for Latin type tests.

## Logo, icon, brand vector

- Recraft V4.1 `vector` or `utility_vector` with hex colours; the real
  logo file is placed, never redrawn.

## Ad variants from a winner

- Ad Multiplier Recreate: `sections` for a new hook or call to action;
  the source must be ours and cleared; check every variant.

## Short sound-led beat

- Seedance 2.5 or Veo 3.1: time-coded beats, sound inside each beat,
  "no music, no captions"; Veo for 4 to 8 s only.

## Repair a good shot

- Editing Room Edit or Relight first; redo only if the face or hands
  change.

## Choosing

Match the brief to a row, then to the recipe it names:

- A short vertical product ad: the real-product row; the product
  comes from a supplied photograph.
- A brand film of six to nine shots: the brand-film row; plan the
  cut before the shots.
- A presenter: the presenter row, with consent first.
- A venue walk-through: the venue row; the place is real, so use
  reference and a fidelity check.
- A poster with words: the poster row, live type.
- A logo or icon: never a generated mark; see the logo row.
- No row fits: split the brief into two pieces that do.

## Decision rule

The row is a starting route, never a prompt. If the brief matches no
row after splitting, the managing-director agent settles the scope,
not a model.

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
