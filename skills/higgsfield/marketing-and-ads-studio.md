# Marketing Studio and Ads Studio

> Reference only. Not a route: pictures are made only by Nano Banana 3
> through fal (LEDGER 4pc, 4ud, 4sg). Read this to understand a supplied
> or past output, never to order a picture.

Verified: 2026-12-10

Read this for campaign pictures with product references, and for ad
concepts made from a brief.

## Marketing Studio Image (three endpoints)

`marketing-studio/image` (2.0 Alpha), `marketing-studio/image/flare`
(2.5 Flare), `marketing-studio/image/sunburst` (2.5 Sunburst) [S13].
Flare fields, read today [S33]:
- `prompt` required, 1 to 5000 characters.
- `quality`: low, medium, high (default), xhigh, max.
- `resolution`: 1k, 2k (default), 4k; pixels depend on ratio.
- `aspect_ratio`: auto (default), 1:1, 3:2, 2:3, 4:3, 3:4, 16:9,
  9:16, 21:9. With enhancement off, auto means square output.
- `image_urls`: 0 to 16 references; JPEG, PNG or WebP; oversized
  ones are normalised.
- `moderation`: auto (default) or low.
- `enhance_prompt` (default false) needs `preset_id` and 1 or 2
  pictures: the product first, an optional person or model second.
  List presets with `GET /marketing-studio/image/presets`.
- Text-to-picture when no references; editing with up to 16.
Sunburst has the same schema as Flare, field for field [S53]. The
2.0 Alpha (`marketing-studio/image`) differs [S99]: `quality` is
low, medium or high only, and with `enhance_prompt` true quality must
be high; the other fields match. The console
rate starts at USD 0.0162 a picture [S97]; quality and size
change it: quote.

## Ads Studio [S29]

`higgsfield/ads-studio/v1.0`: one request turns a brief into 1 to 8
ad concepts, each rendered as one image.
- `prompt` required, up to 8000 characters (the brief: product,
  message, visual direction).
- `niche` up to 1000, `target_audience` up to 2000, `language` up to
  80 (free text such as "en" or "ar").
- `batch_size` 1 to 8 (default 1); `aspect_ratio` default 1:1, with
  14 values (1:1, 4:5, 5:4, 16:9, 9:16, 4:3, 3:4, 21:9, 3:2, 2:3,
  2:1, 1:2, 3:1, 1:3); `auto` is not supported.
- `image_urls` up to 10, product or visual references, downloadable
  without cookies; keep URLs valid during processing.
- Renderer fixed by the studio; quality and resolution are not inputs.
  We do not use Ads Studio for client pictures: with the renderer fixed
  we cannot choose the model or size (4db, 4pc). Use it to read the
  field list only.
- Output: `images` with `index` and `url`, plus an `errors` list for
  failed slots; process every item, not only the first.
- Price: an illustration of about USD 0.084 an image, reconciled to
  token usage (image output USD 30 per million tokens); a batch is
  the sum of the actual image charges [S29].
- Reference guidance only: exact preservation of a product, label or
  text is not guaranteed [S29].

## Craft

1. Reference picture rules: clean cut-out or evenly lit packshot,
   label facing camera, at least 1500 px on the long side, no
   watermarks [judgment].
2. Put the headline words in the brief inside quotation marks, and
   check the render; lay final text on in a template anyway
   (uae-use.md).
3. For Arabic ads, set `language` and still expect letter errors;
   treat the picture as background art.
4. Ask for 3 to 4 concepts, not 8: review time is the cost
   [judgment].
5. Keep one product per request; multi-product scenes mix labels.

## Failure modes

- Label text mutated or mirrored: drop `quality` to compare, then
  re-do with a cleaner reference or composite the real packshot.
- A batch partly fails: `errors` lists slots; failed slots are not
  charged per image [S29]; the adapter keeps only `images[0]`
  (adapter.md).
- `enhance_prompt` true without a preset: 422.
- A person in the second reference without a signed release: do not send.

## Choosing

Re-read 2026-12-14 [S17444][S17445]:

- A product edit from existing shots: the studio's image tool, up to
  16 reference URLs when `enhance_prompt` is false.
- A preset look: `enhance_prompt` true needs a `preset_id` and one or
  two images, and quality must be `high`.
- Eight ad concepts from a brief: Ads Studio, `batch_size` up to 8,
  one image each, fixed 2k and high quality; `auto` ratio is refused.
- Not suited: choosing resolution on Ads Studio; it is fixed.
