# Seedream 5.5 (BytePlus) and Soul (Higgsfield): facts for the plan

Seedream read from BytePlus ModelArk's image API reference, prompt guide
and pricing page; Soul from Higgsfield's catalogue and docs overview.
All read 2026-12-11. "Not found" means the pages do not state it. Back
to [makers-picture.md](makers-picture.md).

## Seedream 5.5: use it for / avoid it for

- Use it for: low-cost clean pack shots, character sheets and edits where
  untargeted areas must stay put (Higgsfield's routing note, not the
  maker's), transparent cut-outs from text or up to 10 references, and
  layer decomposition of one finished picture.
- Avoid it for: more than 10 references (5.0 lite, 4.5 and 4.0 take 14),
  sequential sets, streaming or web search (not on 5.5), Arabic drawn
  inside the picture (not found), and anything needing a seed or
  negative prompt (not found in the reference).

## Route and limits

- `POST https://ark.ap-southeast.bytepluses.com/api/v3/images/
  generations` with an API key. Model ID `dola-seedream-5-5-261028`.
- Rate limit 50 images per minute for accounts enabled from 30 November
  2026; earlier accounts move to 50 on 5 December 2026.
- One image per request.

## Fields that matter

- `image`: URL, Base64 or a list; 10 references on 5.5. Each under 30 MB,
  sides over 14 px, ratio 1/16 to 16.
- `size`: a tier (`1K`, `1.5K`, `2K` default) with the shape described
  in the prompt, or WIDTHxHEIGHT; never mix. Pixel form: 921,600 to
  8,294,400 pixels, so 16:9 tops out at 3840x2160. Example 2K sizes:
  1:1 2048x2048, 16:9 2816x1584, 9:16 1584x2816, 21:9 3136x1344.
- `output_format`: png (default) or jpeg. `background`: auto,
  transparent, opaque; JPEG with transparent fails.
- `response_format`: url (valid 24 hours: download at once) or b64_json.
- `watermark`: default true ("AI-generated" bottom right); false gives
  clean output. Whether to disclose is the client's decision.
- `safety_identifier`: hashed end-user id, up to 64 characters.

## Layer decomposition (new in 5.5)

- `layer_decomposition: true` with exactly one png or jpeg input (512 to
  6000 px, under 30 MB). Returns a base image and up to 99 PNG layers
  with `z_index`, `bounding_box`, `name`, `description`.
- `max_images` 2 to 100 (default 30); quota is held and unused images
  refunded. `text_recognition` returns text, font match and colour for
  regular text, not artistic or handwritten text.
- One failed layer fails the request. Not with `background`; `size` takes
  tiers or `auto` only.

## Prompting and Arabic

- Prompt languages include Arabic on 5.5; that covers prompts, not what
  is drawn. Right-to-left rendering and Gulf dialect: not found.
- Guide advice (written for 4.0 and 4.5; no 5.5 guide found): double
  quotation marks round required wording; concise, exact prompts; name
  what to take from each reference; with several, say which goes where.
  Limit 600 English words or detail is dropped.

## Arabic on a decomposed poster; the badge

- Arabic text recognition: not found. `text_recognition` is not
  turned on for an Arabic poster and its output is never trusted for
  Arabic; the words are retyped from the client's approved copy in
  the layout stage and proofed by the machine Arabic check and the reader panel.
- Mirroring a layout for right-to-left moves text and layout blocks,
  never the photograph, the badge, the seal or any logo; those are
  placed unflipped from the client's file.
- The badge is lifted as a layer only after the licence check
  (higgsfield/terms-and-ownership.md); it is not redrawn.

## Settings for a clean cut-out (the plan row)

- `watermark` false, `output_format` png, `background` transparent
  (not with JPEG), `quality` high; `response_format` url lasts 24
  hours, so download at once and hash the file.
- Check the cut-out on a dark and a light backdrop at 100 per
  cent for halo and holes in the edge.

## Prices (2026-12-11, US dollars per image)

- Input image 0.008 each. Output: up to about 2.6 million pixels 0.020;
  up to about 4.62 million (2K) 0.035; up to 8,294,400 0.079.
- Free tier or batch discount: not found.

## Soul 2.0 (Higgsfield): use it for / avoid it for

- Use it for: a new photorealistic person from text (UGC, fashion
  editorial, character work), a trained character through `soul_id`,
  Soul Cinema for cinema stills and concept art.
- Avoid it for: objects, animals, type, edits, keeping a face from a
  reference, 4K or 8K (no such tier), and any Arabic wording.

## Soul fields (catalogue schema, 2026-12-11)

- Soul 2.0 (`soul_2`, `soul_v2`): `quality` 1.5k or 2k (default 2k);
  `style_id` (works with `soul_id`, not with a reference image); one
  optional image. Ratios 1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3.
- Soul Cinema (`soul_cinematic`): as above plus 21:9.
- Soul Cast: `budget` 10 to 500 (default 50), 16:9 only, no media. Soul
  Location: no parameters. Seed: not found.
- Credits at defaults: 0.125 for Soul 2.0 (3:4, 2k) and Soul Cinema
  (16:9, 2k). Dollar price per image: not found.
- Direct API: the docs show a Soul V2 POST with a `prompt`, key id and
  secret in an `Authorization: Key id:secret` header and an async
  reply with `request_id`; outputs kept at least seven days. Other body
  fields: not found. Do not guess them; use the Higgsfield route.

## Choosing

- Seedream 5.5: the cheapest clean pack shot at 2K, a cut-out with alpha
  from text or up to 10 references, a layer split of a finished picture.
  Does not fit more than 10 references or a seed or negative prompt.
- Soul 2.0: a new photoreal person from text; not objects, type or a
  face kept from a reference.
Near alternative: Nano Banana 3 when a hard mask or 14 references are
needed; GPT Image 2.6 when a markup edit fits (see [makers-picture.md](
makers-picture.md)).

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
