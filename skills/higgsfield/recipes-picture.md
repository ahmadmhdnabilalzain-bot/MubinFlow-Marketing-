# Picture recipes

Verified: 2026-12-14

Read this to make a known kind of still. Fictional clients. Bench on
the real product before promising [judgment].

## 1. Packshot on colour (Recraft utility)

- Route: `recraft/v4.1/utility/pro/text-to-image`, 2K, palette from
  brand colours as `{"rgb": [R, G, B]}` objects [S48], flat front view.
- Use for tiles and marketplace banners where the real packshot is
  not yet shot. For the final product listing use the real photo.

## 2. Lifestyle product scene (Marketing Studio Sunburst)

- Flare exists on the endpoint list but is never offered.
- Inputs: three product views as `image_urls`, `quality` high,
  `resolution` 2k, ratio 4:5 [S33]. Prompt: setting, light, props.
- Check label and shape against the reference at 100 per cent.

## 3. Ad concept set (Ads Studio)

- Brief with product, message, audience, `language`; `batch_size` 3;
  ratio 4:5; product reference images [S29].
- Review every returned image and the `errors` list [S29]; select two.

## 4. Fashion or lifestyle portrait (Soul 2)

- `batch_size` 4, 1080p, a style chosen from the list [S32]. For a
  recurring brand ambassador: train a Soul ID from a consenting
  person or an invented character [S34].

## 5. Cinematic still for a film start frame (Soul Cinema)

- 21:9 or 16:9, "single frame, practical lights, shallow depth".
  Then use the picture as `image_url` for Seedance 2.5 [S16].

## 6. Edit a supplied picture (Qwen edit or Marketing Studio refs)

- Up to three references on Qwen edit, 16 on Marketing Studio
  [S49][S33]. "Change only the background to ...; keep the product
  and label exactly."

## 7. Headline art (Ideogram)

- English headline, short (3 to 6 words), quoted, clear space. Check
  every letter; never for Arabic.

## 8. Moodboard exploration (Z-Image Turbo)

- Twelve cheap frames at 1k; choose three directions; finish on a
  better model.

## 9. Storyboard frames for film

- Soul or Marketing Studio at 16:9 or 9:16; same palette words in
  every frame; these become first frames.

## 10. Arabic social post background

- Generate artwork with clear space only; lay Arabic text with a real
  font in the template stage (uae-use.md).

## Quality setting: draft against client

- `low` is the draft setting: a fact, not a route. Never use it to
  test a layout or a prompt (free mock-ups and the prompt lint do
  that), nor for a picture the client sees (LEDGER 4db, 4eb). The client setting
  is `high`, at the size ordered
  (GPT Image 2.6 `quality` `high` at 2K).
- Make the picture once at `high`, then run the checks below on it.

## First test: what each recipe must measure

1. Packshot on colour: swatch of the background against the brand
   value (sample the pixels); edge cleanliness; shape.
2. Lifestyle scene: label and shape against the references at 100
   per cent; the 16-reference limit not exceeded.
3. Ad concepts: count of returned images against `batch_size`; the
   `errors` list; headline text correctness.
4. Portrait: hands, teeth, skin texture at 100 per cent; face match
   across the four.
5. Cinematic still: aspect and light direction; usable as a first
   frame (subject placement for the move).
6. Edit: pixels outside the change region unchanged.
7. Headline art: letter-by-letter accuracy, spacing.
8. Moodboard: diversity of the twelve; seed recorded.
9. Storyboard: palette consistency across frames.
10. Arabic background: clear space present, no stray glyphs.
Reasoning: pick the model whose schema carries the control the piece
needs (references, palette, batch, text). Two failures on the same
measure mean change model.

## Checks for every recipe

Ratio and size as ordered; hands, faces and text inspected at 100 per
cent; label vs reference; no stock-looking artefacts; request id and
cost logged; output copied to storage.

## Choosing a recipe

- A clean product on colour: recipe 1 (vector or utility model); the
  real photograph still wins for the client's actual product.
- A lifestyle scene around the product: recipe 2 with the product
  photo as a reference.
- Several ad concepts to choose from: recipe 3, at draft quality, then
  one concept to final.
- A person: recipe 4 only for an invented person; a real one needs a
  release.
- A film start frame: recipe 5, checked at the target ratio.
- Arabic social background: recipe 10, with the Arabic text set as
  live type afterwards.
- Not suited: using recipe outputs as final art for a regulated claim.

## Traps

- Each output of a batch counts separately in the queue [S17431];
  check the estimate first [S17435].
- Ads Studio needs a unique idempotency key per intended generation
  [S17445].
- Soul 2 `seed` is random from 1 to 1,000,000 unless set; set it to
  repeat a result, and vary one thing at a time [S17442].
- Save outputs within seven days [S17435].
