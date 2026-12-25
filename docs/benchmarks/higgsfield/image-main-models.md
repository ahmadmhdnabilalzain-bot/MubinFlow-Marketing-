# Higgsfield picture models: the ones we route to

Dated 2026-12-10. Facts from the read-only catalogue schema (free) and
the model pages. "Purpose" is the host's own routing line. Samples:
`samples-pictures.md` (53 stills viewed: mean mark 6.1; hands and limbs
named in 24).

Superseded as routing: we make pictures with Nano Banana 3, Flux 3.1 or
Muse Image 2 only. The "default", "pick when" and "use" lines below are
what the record found, not what we route to.

## GPT Image 2.6 Sunburst (`gpt_image_2_6`): the default

- Purpose (host): every image request that meets no other entry's
  condition: photos, product shots, edits, text, design, GIF and SVG.
- Inputs: quality auto, low (default), medium, high, xhigh, max;
  1k (default), 2k, 4k; background auto, opaque, transparent; batch 1
  to 4; format png, jpeg, webp, gif or svg (SVG takes no references);
  size WxH (multiples of 16); GIF frames 2 to 64, 20 to 2,000 ms each;
  up to 16 reference images; 15 ratios up to 21:9, 27:16, 4:5.
- Price: not published per image (page credits). Pick when: a real
  product kept true from references (CC1 item 4), exact text, edits,
  a transparent cut-out look. Never for: a new photoreal person (use
  Soul) or a brand vector (use Recraft). Set quality: the default
  `low` is for drafts; use `high` for delivery.
- Samples: 7 viewed, mean 6.5 (the highest of any maker), 2.0 faults.
- Flare (`gpt_image_2_6_flare`): same schema, cheaper and faster; only
  when asked. GPT Image 2.5 (`gpt_image_2_5`): flare or sunburst
  variants, same limits; GPT Image 2 (`gpt_image_2`): 1k to 4k, quality
  low to high, no reference roles listed. OpenAI Hazel (`openai_hazel`):
  text, logos, diagrams and infographics; up to 16 inputs; 1:1, 3:2,
  2:3 only. Pick Hazel when: an infographic or diagram is the job.

## Nano Banana family (Google)

- Nano Banana 2.1 (`nano_banana_2_1`): 1k to 4k; mask for regional
  edits; thinking minimal, medium or high; web and image search; seed;
  up to 14 images and one reference video. Purpose (host): only a new
  cartoon or illustrated character; not photos, product shots, photo
  edits or exact text. Samples: 1.
- Nano Banana 3 (`nano_banana_3`): 1k to 8k; png, jpg, webp, svg;
  transparent background; mask (white edits, black keeps); up to 14
  images or 10 reference videos (not with a mask); ratios to 8:1.
  Purpose (host): when asked. Pick when: 8K or a masked edit of a
  supplied image with transparency.
- Nano Banana Pro (`nano_banana_pro`): 1k to 4k (default 2k); text and
  diagrams; up to 14 references. Nano Banana 2, 2 Lite (1k only) and
  the original (8 references) are cheaper steps. "Shots" (nine shots
  from one image) is a tool, see `tools-and-apps.md`.

## Soul (Higgsfield): people

- Soul 2.0 (`soul_2`, `soul_v2`): 1.5k or 2k; curated style ids;
  `soul_id` for a trained character; one image. Purpose (host): only a
  new photoreal person from text: an influencer, editorial or fashion
  portrait. Never for: objects, animals, type, edits, or keeping a
  face from a reference (use `soul_id` or Seedream 5.5 for that).
- Soul Cinema (`soul_cinematic`): 1.5k or 2k; cinema-grade stills and
  concept art; `soul_id`; ratios to 21:9. Pick when: a cinematic still
  of a character. Soul Cast: consistent character identity (budget 10 to
  500); Soul Location: environments; `soul_cinema_studio`: style ids,
  custom references, prompt enhancing.
- Samples: Soul stills are the commonest in the feed (about 360 of
  1,214 items); none was scored in this unit beyond a sample of 53.

## Seedream (ByteDance)

- Seedream 5.5 (`seedream_5_5`): 1k, 1.5k, 2k, 4k; always PNG; transparent
  background; up to 10 references. Purpose (host): only a character
  sheet, or an edit that must keep everything untargeted unchanged,
  including face edits on real photos.
- Seedream 5.0 Pro: 1k to 2k, `remove_bg`, inpaint flag; API from USD
  0.054 an image. Lite and Flash are faster tiers. Seedream 4.5: basic
  up to 4K, high up to about 6K; 14 references; samples: 5, mean 6.4.
  3D Jutsu Angles: new views of an image, on Seedream 5.0 Pro.

## Recraft V4.1 (`recraft_v4_1`)

- `model_type`: standard, vector (logos, typography, icons), utility
  (flat, predictable product shots and mockups), utility_vector.
  1k or 2k; a palette of up to 10 hex colours; a flat background
  colour; no reference images. Purpose (host): only vector graphics,
  logos, icons and brand assets. Never for: photos, people, edits.
  API from USD 0.035 an image. Pick when: the brand palette must be
  exact (give the hex values).
