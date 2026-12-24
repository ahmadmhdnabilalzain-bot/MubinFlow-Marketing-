# Requests for still pictures

Verified: 2026-12-06

A still fixes the look for everything after it, so it is the first
step of any clip. Sizes come from `skills/platform-specs/delivery-ceilings.md`
(master first, then the smallest tier that reaches it); parameters
from model-parameters.md.

## Choose the route first

1. **Plate and composite (first choice for any pack with print).**
   Generate only the surface, background or scene, with an empty
   place for the product, and let the renderer set the real
   cut-out photograph of the product into it, with the client's real
   words on top. The print on the pack is then the client's file, not
   a model's drawing. [judgment]
2. **Edit from the client's photo.** Use when the product itself must
   sit in a changed scene and no cut-out composite can do it. The
   model redraws the product, so print and label may drift: judging
   needs the viewer (judging.md). [judgment]
3. **Text only.** For backgrounds and moods with no product.

Done when the sheet names the route and why.

## The anatomy

One working order for your own sheet: type of picture, subject,
state or action, setting, light, camera, style, composition and
clean space, exclusions, then size and aspect set as parameters.
Reorder to the wording the chosen model's own page or guide uses;
the sheet records which guide. For the picture models the operator calls (Nano
Banana 3, Flux 3.1 or Muse Image 2 through fal, by the kind of picture, 4zm):

- Nano Banana 3 (where layers are lifted out too). Order, as both
  Google [S27] and fal give it: a narrative scene, not keywords:
  subject, action, setting, composition, style and specs [S17630] (official);
  the product and its finish before the setting and the
  light [S17631] (official). Rules and review checks follow below.

## Exclusions, by family

- Say the wanted scene positively ("a clear, empty terracotta
  surface"), and name what must not change ("keep the pack exactly as
  in image 1"), before any list of things to avoid. [judgment]
- Google's own guide allows negatives in three places only: clean
  exclusions ("no logos, no watermarks", "no extra text"), removals
  ("remove the mug", "no cast shadow") and a short "Avoid:" line
  inside a photographer's brief [S17630] (official). Use those and no
  more. The builder writes positive wording only.
- Name every light source ("lit only by the amber lamp; no ceiling
  lights") when stray light appears [S17630] (official).
- If the host's list shows a negative field for a model, use it for
  the unwanted objects and use that model's own wording.
- Text: do not name text at all in a picture request except to ask
  for plain, empty space where words will go (never-in-a-request.md).

## Camera, lens and light words models respond to

A product photographer's vocabulary. These are craft words, not
fields; test on the first request only through judging. [judgment]

- Camera height and angle: eye-level, high three-quarter, top-down
  flat lay, low angle looking up at the product.
- Distance and framing: macro close-up, close-up, medium, wide
  environmental; centred, rule of thirds, product in the lower
  third.
- Lens and focus: 35 mm for environment, 50 mm for natural
  perspective, 85 mm for flattering compression, 100 mm macro for
  detail; shallow depth of field with the background softly blurred;
  everything sharp front to back.
- Light: soft window light from the left; large diffused softbox
  above; hard side light with crisp shadows; backlit with a rim of
  light; golden-hour low sun; overcast even light.
- Quality of light: soft, diffused, glowing, high contrast, low
  key, high key; warm 3000 K or cool 6500 K for colour mood.
- Surfaces and props: matte, glossy, brushed, textured linen;
  one prop at most.
- Light direction fixes shadow side: say where the shadow falls so
  the renderer's added elements can match it.

## By subject

### Product on a clean background or in a scene

- Route 1 above for printed packs. For a plain product (no print),
  route 2 is acceptable.
- Edit requests say what stays: "keep the product exactly as in
  image 1: shape, colour, printed design, proportions". Nano Banana 3 takes
  up to 14 references.
- Fields: only those the model's own page lists
  (`generation-specialist`, `frameworks/model-facts.md`).

### Food

- Real dishes come from the client's photograph. A generated dish is
  not the menu item and is a claim problem.
- Generated is acceptable for mood only: steam over a neutral plate,
  scattered ingredients, a table setting with no named dish.

### Interior and property

- Never generate a real property or a unit for sale: buyers will
  compare it with the real thing. Use photographs. Generate only
  textures or lifestyle plates with no claim attached.

### People

- Read film-method.md first: any picture of a person follows it. No
  generated person wears Emirati national dress.
- No likeness on file: describe role, clothing and setting, never
  resemblance to anyone. If the person must repeat across pieces,
  see references-consistency.md.
- Show hands when the shot needs them, then check count, joints and
  contact; hiding them repairs failed takes. One or two people is
  safest, up to five if far enough apart to read; backs, silhouettes
  and side views hide small errors. [judgment]
- Say plainly what is worn and where; models default to clichés.
  Whether dress and setting are right for a UAE audience is judged by
  the reader panel's Gulf reader (judging.md).

### Abstract backgrounds

- Describe colour fields, gradient direction, grain and light, never
  objects; ask for the destination aspect and the smallest tier that
  reaches the master.
- Brand colour: describe the mood and match the exact colour in the
  renderer.

## Nano Banana 3 rules (read 21 Dec 2026)

Each fact carries its source. "Official" means Google's or fal's own
page states it; "reported" means a third party's test or advice, so
test it on the first request. The review checks are in judging.md,
"Nano Banana 3 pictures"; write the request to pass them.

### Order and shape of the request

- Write the product's exact colour and finish from the spec sheet:
  in a text-only run the model has nothing else [S17631] (official).
- Say which part of the frame stays empty and in what colour, so no
  later edit is needed [S17631] (official).
- Leave quality tags ("8K", "award-winning") out: size is a field
  [S17631] (official). Ratio and size are never prompt words.
- An image count written in the prompt is ignored while the field
  `limit_generations` is on, its default; one image a round
  [S17631] (official).
- Sources differ on thinking: Google and fal advise `high` for dense
  layouts and aligned layers [S17630] (official); one test saw no
  visible difference on a counting prompt [S17633] (reported). Start
  at `medium`; raise it for dense layouts and layers only.

### Words in pictures, and Arabic

- Official: quote every copy block with its role and name a font or
  give a specimen [S17630] (official); fal puts on-image text in
  double quotes [S17631] (official).
- Reported: 72 of 72 asked strings came out exactly in English,
  Spanish and Japanese, yet 8 of 9 cereal boxes gained invented
  text, 4 of 9 posters gained a credits block or stray print terms,
  "red serif" came out sans-serif on all six signs, and a blue brand
  name came out white with a blue outline on 5 of 9 boxes
  [S17633] (reported).
- No source, official or reported, states how Arabic renders; the
  tests used English, Spanish and Japanese. Our rule stands (4qg): no
  words, Arabic or English, go into a picture prompt (a concept
  preview apart, 4yh); the renderer
  lays them in the clean zone (`generation-specialist`,
  `frameworks/arabic-in-images.md`).

### Reference images

- Up to 14 references [S17630] (official). Label each by role and by
  what not to copy: talent, palette, props, location, so a wrong
  background or light does not bleed in [S17630] (official). One job
  each: the first for shape, the second for light, the third for
  layout [S17632] (reported).
- Name each as "image 1", "image 2" in the request. At 14, props kept
  their place in 3 of 3 takes but small details slipped (a beanie's
  three pompoms came out as one or two); at 4 and 8 all details held
  [S17633] (reported). Fewer references did not mean better detail.
- Google's image generation page (read 2026-12-24) states up to 10
  objects and 4 characters among the 14 [S27] (official). The product's
  keep clause names shape, colour, finish and print; the client's
  photograph is the reference.

### Editing and inpainting

- End every edit with a keep clause: "Keep the architecture, light,
  rug and camera angle unchanged. Change nothing else." Point at one
  element by position, image number or coloured mark [S17630] (official). fal
  orders it the same way: the change first, then what
  stays [S17631] (official).
- Three controls: the prompt for colour, material and finish; a
  marked-up image where each mark's meaning is stated and the marks
  removed; a mask where surrounding pixels must stay [S17630] (official). Mask
  the old object with its shadow and reflection, and
  keep mask edits at 2K or under [S17630] (official).
  Mask format is in `makers-picture-nano-banana.md`.
- One change a turn; branch from one approved master in one or two
  hops; upscale last [S17630] (official).
- Sources differ on drift: Google says long sessions keep faces,
  products and rooms steady [S17630] (official); a test of 20 chained
  edits saw the character change from round 3, a plain wall shift
  colour and streak by round 7, and fine texture soften early
  [S17633] (reported). Plan for two hops, not twenty.
- Even with a mask the whole frame is re-rendered; about 3 pixels in
  100 outside the edit stayed identical [S17633] (reported). Where
  pixels must not move, composite the approved edit onto the original.

### Aspect, size and resolution

- Native sizes are 1K and 2K; 4K and 8K come from upscaling an
  approved master [S17630] (official): these are the model's own sizes.
  Make a still at the size needed. Upscale only a finished still, for print past
  the model's largest size, last, inventing no detail; never a face or a film.
  fal exposes `resolution` up to
  8K and advises drafting at 1K [S17631] (official).
- Ratios: 14 presets (1:1, 4:5, 16:9, 9:16, 21:9, wide and tall
  banners) and custom ones such as 2:1 [S17630] (official); fal lists
  `auto` and 14 fixed ratios from 8:1 to 1:8 [S17631] (official).
- Reported: 4K showed finer detail than 2K; 8K showed none finer and
  was softer pixel for pixel in 3 of 3 runs; a fixed seed gave four
  framings across sizes, so upscale a master, never regenerate
  [S17633] (reported). 8:1 and 1:8 followed the layout; at 2K the short
  side is 704 pixels [S17633] (reported).

### Camera, lens and light

- A photographer's brief: camera, lens, film stock, light and one
  imperfect texture, with a short avoid line [S17630] (official).
- Optics and style are separate controls: from one approved 50 mm
  anchor shift to 24 mm low-angle or 85 mm shallow depth, keeping
  likeness and wardrobe [S17630] (official). Change only light,
  surface and film words to change the mood [S17630] (official).
- Name a light's direction and source [S17631] (official).
- Reported weakness: a hard flash with a crisp backdrop shadow came
  in 0 of 5 takes [S17633] (reported); plan another light or check it.

### Photoreal skin and materials

- Ask for texture, not "perfect": visible pores, fabric weave, creases;
  avoid airbrushed skin, HDR and CGI sheen [S17630] (official).
- Plastic or pasted people (Nano Banana 3 only; a model whose maker
  page says no skin descriptions gets none): name fine lines, pores, freckles,
  film grain; vary pose and head angle across turns; say how the scene's light
  falls on skin, hair and eyes [S17630] (official).
- Packaging: describe the surface physics: cylindrical or creased
  perspective, ink finish, exposed metal rims, condensation
  [S17630] (official).
  Empty glass came out opaque in 3 of 3 takes [S17633] (reported).

### Brand colour

- Replace "brand red" with a HEX value, a named font or an uploaded
  specimen [S17630] (official); fal gives the HEX beside the colour
  name [S17631] (official).
- No source gives a tolerance. Put the HEX in the request, measure
  the result, and keep the renderer's grade as the colour of record.

### Transparent backgrounds

- Set `background` transparent with PNG and say "isolated on a
  transparent background"; leave floors and plinths out; add "no cast
  shadow" or ask for a "soft, semi-transparent contact shadow"
  [S17630] (official) [S17631] (official). Test on a dark and a light
  backing [S17632] (reported).

## Seeds

Record the seed where the request has one. A seed with an unchanged
request reproduces a result; it is not a retry device. [judgment]

## Worked piece: a plate for a vertical clip (fictional client)

Rimal Roastery: a 9:16 Reel plate to which the renderer will add the
real bag and the price. This is step 1 of the clip piece in
video-from-image.md.

- Route: plate and composite (the bag has print).
- Model and mode: Nano Banana 3 through fal, text to image,
  `aspect_ratio` 9:16, 2K. Why 2K: the start image should reach the
  clip's size (the vertical master in model-parameters.md, sizes);
  1K is not known to reach it, and 2K is the next tier up, not 4K.
  [judgment]
- Request: "Photographic still, vertical. A matte terracotta
  tabletop with a white ceramic cup of black coffee on the right,
  a thin wisp of steam rising from the cup. Soft window light from
  the left, gentle shadow falling right, shallow depth of field,
  eye-level camera, plain warm wall behind. The left half of the
  tabletop is clear and empty. The upper third of the frame is plain
  wall."
- Why it lands: everything the clip will move (cup, steam) is in the
  still; the bag is absent and will be composited; clean space is
  asked for positively; there is no product print to drift.
- Judge: pixel size and ratio (technical data), the cup and steam
  wisp present, clear left half, plain upper third (frames).
  Lighting direction and the look of the steam: the viewer's
  report if sure, otherwise a measured check
  (judging.md).
