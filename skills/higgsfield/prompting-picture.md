# Prompting pictures

> Reference only. Not a route: pictures are made only by Nano Banana 3
> through fal (LEDGER 4pc, 4ud, 4sg). Read this to understand a supplied
> or past output, never to order a picture.

Verified: 2026-12-14

Read this to write or fix a picture prompt. Field limits come from
the schemas; the craft is judgment [judgment].

## Limits [S32][S33][S29]

- Marketing Studio prompt 1 to 5,000 characters [S33]; Ads Studio
  brief 1 to 8,000 [S29]; Soul prompt required, no maximum stated
  [S32].
- Soul short prompts may be auto-enhanced even when enhancement is off
  [S32]: if wording matters, write at least two full sentences.

## Photo-brief structure [judgment]

1. Subject and count; 2. action or pose; 3. setting; 4. light; 5.
lens and framing; 6. mood and palette; 7. surface and texture words;
8. what must be left clear (for text overlay).

Example, Rimal Roastery (fictional): "One matte black 250 g coffee
bag standing on a pale oak counter beside a glass of cold brew, soft
side light from the left, shallow depth, 85 mm look, warm neutral
palette, clear space above the bag for a headline."

## Rules

- Concrete over adjectives: "brushed brass", not "luxurious".
- One idea per picture; two products mean two pictures.
- Say ratio-driven composition ("tall frame, subject low, sky above")
  so the crop for stories works.
- For people: age range, clothing, expression, light; avoid named
  celebrities and look-alikes.
- For editing: state what changes and what stays ("keep the label and
  bag shape exactly as the reference; change only the background").
- Enhancers: when `enhance_prompt` rewrites your words, product claims
  can slip in; compare the enhanced text if the API returns it, and
  keep the original in the log.

## Text on picture

Models in the GPT and Ideogram families render English headlines
better than others, and still need checking letter by letter
[judgment]. Arabic: do not rely on it (uae-use.md). Where the brief
needs words in a picture, send them in quotation marks and add "exact
text" once; if they come back wrong twice, overlay.

## Style control

- Soul: pick a `style_id` from the styles list and leave
  `style_strength` alone (no effect today) [S32].
- Recraft: give brand colours as palette values; photographic words
  are ignored by vector forms [S24].
- Seeds: fix the seed while changing wording, then change the seed
  while keeping the wording [S32].

## Diagnosis

- Plastic skin: lower quality tier or add "natural skin texture,
  pores, soft flyaway hair"; avoid "perfect".
- Wrong hands: crop out, or pose them in pockets or out of frame.
- Label wrong: reference too small; supply a flat, front view.
- Muddy colours: say the palette; remove contradictory mood words.

## Choosing

- Which model for the picture: the picture catalogue and
  [choosing a model](choosing-a-model.md) decide; this file only
  shapes the prompt once the model is chosen.
- A long brief or a short one: the photo-brief structure for a hero
  image; one line for a moodboard frame.
- Text on the picture: a headline of a few Latin words on a model
  built for it ([other picture models](other-picture-models.md));
  Arabic or small print in the edit, not in the model.
- A style by name or by reference: a reference image for a brand
  look; style words only for exploration.
- Not suited: reusing a prompt across models; each model's limits
  and dialect differ.

## Traps

- Soul 2 may enhance a short prompt even with `enhance_prompt` false
  [S17442].
- Marketing Studio `auto` ratio is square when enhancement is off
  [S17444].
- The 1k, 2k and 4k values are tiers; pixels depend on the ratio
  [S17444].
- Prompts over 5,000 characters on Marketing Studio are refused
  [S17444].
