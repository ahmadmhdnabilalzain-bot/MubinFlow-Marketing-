# Picture recipes

Verified: 2026-12-14

Read this to make a known kind of still. Fictional clients. Bench on
the real product before promising [judgment].

## The recipes

Every picture is made by Nano Banana 3 through fal (LEDGER 4pc, 4ud,
4sg); no Higgsfield picture model is a route. The recipes name the kind
of still and what to judge on it; the generation specialist makes it.

1. Packshot on colour: flat front view, palette from brand colours.
   For tiles and marketplace banners where the real packshot is not
   yet shot. The final product listing uses the real photo.
2. Lifestyle product scene: three product views as references; setting,
   light, props in the prompt. Check label and shape at 100 per cent.
3. Ad concept set: brief with product, message, audience, language;
   three concepts; review every image; select two.
4. Fashion or lifestyle portrait: an invented person only; a real one
   needs a release (people-and-consent).
5. Cinematic still for a film start frame: 21:9 or 16:9, "single frame,
   practical lights, shallow depth"; then it is the film's `image_url`.
6. Edit a supplied picture: "Change only the background to ...; keep
   the product and label exactly."
7. Headline art: English, short (3 to 6 words), quoted, clear space.
   Check every letter; never for Arabic.
8. Moodboard exploration: twelve frames; choose three directions.
9. Storyboard frames for film: 16:9 or 9:16; same palette words in
   every frame; these become first frames.
10. Arabic social post background: artwork with clear space only; lay
    Arabic text with a real font in the template stage (uae-use.md).

## Quality setting

- Make the picture once at the tier that ships, at the size ordered
  (LEDGER 4db, 4eb); never a draft for a layout or a prompt (free
  mock-ups and the prompt lint do that).
- Then run the checks below on it.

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
Two failures on the same measure mean the brief or the references
change; the picture model does not (Nano Banana 3 only).

## Checks for every recipe

Ratio and size as ordered; hands, faces and text inspected at 100 per
cent; label vs reference; no stock-looking artefacts; request id and
cost logged; output copied to storage.

## Choosing a recipe

- A clean product on colour: recipe 1 (flat, on a plain colour); the
  real photograph still wins for the client's actual product.
- A lifestyle scene around the product: recipe 2 with the product
  photo as a reference.
- Several ad concepts to choose from: recipe 3, then one concept to
  final.
- A person: recipe 4 only for an invented person; a real one needs a
  release.
- A film start frame: recipe 5, checked at the target ratio.
- Arabic social background: recipe 10, with the Arabic text set as
  live type afterwards.
- Not suited: using recipe outputs as final art for a regulated claim.

## Traps

- Each output of a batch counts separately; check the estimate first.
- Set a seed to repeat a result, and vary one thing at a time.
- Save outputs at once; links expire.
