# Presets: Marketing Studio (649 entries), types and inputs read

Read 2026-12-11 with the read-only `get_presets` call (source
marketing_studio, first page of 50 of 649). Only the first page was
listed, so most names are "not read". One detail was opened per type,
to read its input schema. Nothing run, price "not found" (no price in
the listing or schema).

## The six types (type field) and what each takes

All six opened presets share one core input and run through
`execute_preset`: product_media_id (one product image, required) and
prompt ("Describe your result", up to 5,000 characters, optional).
Differences:

- product_shots_people (example: Chilled Can): adds an avatar object
  {id, type preset or custom} and a hidden avatar_media_id. A person
  holds or uses the product. Output is an image (preview is a still).
- product_shots (example: Ice Cube Hover): product only, no avatar.
  Image preview.
- hypermotion (example: Monospace Callouts): product plus prompt, a
  video preview. Callout and macro looks.
- mixed_media (example: Pixel Block Yard): same two inputs, video.
- 2d_motion (example: Pastel Shape Choreography): same two inputs,
  video; flat graphic motion.
- saas_motion (example: Echo Wave): adds brand_url (a web address,
  optional) for software brands; same video output.

Not found: output length, resolution, aspect ratio, number of
variants, and the credit price. They are not in these schemas.

## Names read on the first page (50 of 649)

- product_shots_people: Chilled Can, Brushed Tin, Golden Dew, Emerald
  Pajamas, Sky High Chili, Blue Sky Cap, Raglan Smile, Cozy Pour, Pink
  Eyeshadow.
- product_shots: Ice Cube Hover, Linen Lid Lift, Off Kilter, Pistachio
  Void, Buried in Ice, Slanted Shelf Duo, Paint Puddle, Slatted Light
  Breakfast.
- hypermotion: Monospace Callouts, Wheatpaste Wall, Green Tea Macro,
  Claymation Storm, Slow ambient, Ukiyo-e Paper Waves, Candy Color
  Swap, Chili Burst, Cardboard City Nights.
- mixed_media: Pixel Block Yard, 90s Bedroom CRT, Halftone Street
  Collage, Pink Balloons, Pastel Float, Chrome Core, DVD Collage,
  Japanese Glistening Water.
- 2d_motion: Pastel Shape Choreography, Retro Starburst Orbit,
  Storybook Page Turns, Fashion Editorial Reveal, Music Zine Collage,
  Continuous Line Botanical, Sticker Bomb To Minimal, Falling Type
  Mosaic.
- saas_motion: Echo Wave, Ink and Ribbon, Vibrant Carousel, Acid
  Graphic, Nova, Paper Carousel, Simple, Shutter Bands.

Category slugs the tool gives: all, motion, product-shot, effects.
Use category and query (all words must match) to find a style without
paging 649 entries.

## How we use them (verdicts)

Not routed: these presets choose their own model, and client film is Muse
Video 2 or Happy Wan and client pictures Nano Banana 3, Flux 3.1 or Muse
Image 2 only. Study them as looks.

- Pick when: a quick social set from one packshot where the look is
  more important than exact geometry: product_shots for stills,
  hypermotion or 2d_motion for a six-second hook.
- Never for: exact labels, small print or Arabic pack text. Each
  preset rewrites the product's setting, and the schema has no
  fidelity or label-lock control. After any run, compare the pack
  against the original plate (our house check) before it ships.
- People variants (product_shots_people): the avatar is a stock or
  custom person. A custom avatar of a real person needs recorded
  consent. Dress and setting in these stock looks were not viewed
  for Gulf fit: "not found".
- Per brand pieces: name the preset in the plan, prove one clip, and
  never paste its text. A plan row cannot use these as a model; they
  are recipes that choose their own model.
