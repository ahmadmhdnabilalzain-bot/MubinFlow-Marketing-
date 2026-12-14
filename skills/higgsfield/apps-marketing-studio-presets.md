# Marketing Studio presets

Verified: 2026-12-11

Read this to pick a Marketing Studio preset for a packshot set or a
six-second product hook. Source: the read-only connector, `get_presets`
with source marketing_studio, first page of 50 of 649, read
2026-12-11, plus one opened detail per type. Nothing run. Price, output
length, resolution, aspect ratio and variant count: not found (not in
the listing or schema). Quote before any run (pricing-and-estimates.md).

## The six types and their inputs

All six run through `execute_preset` and share two inputs:
`product_media_id` (one product image, required) and `prompt` (up to
5,000 characters, optional). They differ as follows.

- product_shots_people (example Chilled Can): adds an avatar, an object
  with `id` and `type` preset or custom. A person holds or uses the
  product. Output is a still.
- product_shots (Ice Cube Hover): product only. Still.
- hypermotion (Monospace Callouts): product and prompt; video. Callout
  and macro looks.
- mixed_media (Pixel Block Yard): same inputs; video.
- 2d_motion (Pastel Shape Choreography): same inputs; video; flat
  graphic motion.
- saas_motion (Echo Wave): adds optional `brand_url` for software
  brands; video.

## When `product_shots_people` fits

Name it `product_shots_people` when an ad needs a person holding or
using the real product (a marketplace or social ad with a model, a
hand with the can). Inputs: `product_media_id` (the client's own
photograph), an avatar from a preset or a custom reference, and an
optional `prompt`. Output is a still. Use `product_shots` when no
person is wanted. The avatar is invented: no real likeness, and the
label is checked against the photograph on every still [judgment].
Not found for any of the six types: credits, output size, variant
count and aspect ratio (not in the listing or schema, read
2026-12-11). Say "not found", quote before any run, and never give a
figure for them.

## Names read (50 of 649; the rest not read)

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

Finding one without paging 649: use `category` (all, motion,
product-shot, effects) and `query` (all words must match).

## Choosing: use it for, avoid it for

- Use it for a quick social set from one packshot where the look
  matters more than exact geometry: product_shots for stills,
  hypermotion or 2d_motion for a six-second hook.
- Avoid it for exact labels, small print or Arabic pack text. Each
  preset rewrites the setting and the schema has no fidelity or
  label-lock control.
- People variants: the avatar is a stock or custom person. Dress and
  setting of the stock looks were not viewed for Gulf fit: not found;
  view before client use.

## Refuse

- Shipping any result before comparing the pack against the original
  plate (house check).
- A custom avatar of a real person without recorded consent.
- Naming a preset as a model in a plan row: it is a recipe.
- Pasting a preset's text into a prompt or a client document.
