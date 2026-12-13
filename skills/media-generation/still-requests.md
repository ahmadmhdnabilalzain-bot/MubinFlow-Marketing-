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
the sheet records which guide. For the models the operator can call:

- Soul 2 and Marketing Studio Image: the pages read give fields,
  not a prompt guide. Use the plain order above. [judgment]
- Borrowed craft [judgment]: Google's guide for its image models
  gives type of shot, subject, setting, light, angle and lens
  [S27]; Black Forest Labs asks for subject, setting, style,
  lighting and composition and refers to inputs by position [S28].
  Neither model can be called by the operator. They are borrowed
  for the order only; take no wording rule from them.

## Exclusions, by family

- Soul 2: no negative or exclusion field in its schema [S21]. State
  the wanted scene positively ("a clear, empty terracotta
  surface") rather than naming unwanted objects in the request,
  which invites them. [judgment]
- Marketing Studio Image: no exclusion field in its schema [S22].
  Same positive wording. Name the thing that must not change
  ("keep the pack exactly as in image 1"), not a list of things to
  avoid. [judgment]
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
  image 1: shape, colour, printed design, proportions". Marketing
  Studio takes up to 16 images when enhancement is off [S22].
- Quality field: set it deliberately. Use `medium` unless the picture
  is the final deliverable at large size. [judgment]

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

- No likeness on file: describe role, clothing and setting, never
  resemblance to anyone. If the person must repeat across pieces,
  see references-consistency.md.
- Keep hands out of frame or small and still; one or two people;
  backs, silhouettes and side views hide small errors. [judgment]
- Say plainly what is worn and where; models default to clichés.
  Whether dress and setting are right for a UAE audience is for a
  automated check (judging.md).

### Abstract backgrounds

- Describe colour fields, gradient direction, grain and light, never
  objects; ask for the destination aspect and the smallest tier that
  reaches the master.
- Brand colour: describe the mood and match the exact colour in the
  renderer.

## Seeds

Soul 2 takes a seed [S21]; Marketing Studio Image has none in its
schema [S22]. Record it. A seed with an unchanged request reproduces
a result; it is not a retry device. [judgment]

## Worked piece: a plate for a vertical clip (fictional client)

Rimal Roastery: a 9:16 Reel plate to which the renderer will add the
real bag and the price. This is step 1 of the clip piece in
video-from-image.md.

- Route: plate and composite (the bag has print).
- Model and mode: Marketing Studio Image, text to image,
  enhancement off, `quality` medium, `aspect_ratio` 9:16,
  `resolution` 2k [S22]. Why 2k: the start image should reach the
  clip's size (the vertical master in model-parameters.md, sizes);
  the tier's pixels are not stated on the page, so 1k is not known to
  reach it, and 2k is the next tier up, not 4k. [judgment]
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
