# Recipes: cars and fashion

Verified: 2026-12-06

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Use when the subject is a car or a garment or accessory. These
two subjects punish a model's weakest habits: exact shape and fine
print. In each, the real thing is the product, so the first question
is always [composite or generate](../playbooks/composite-or-generate.md).
Craft judgement unless tagged [judgment].

## The method for these subjects

Nothing here is a prompt to reuse. Build each piece through the
[method](prompt-method.md). What these subjects add:

- Layer 1: a car, a garment or a flat is bought on one proof: its line,
  its cloth, its light. Name that proof first.
- Layer 2: one cause per beat (the car arrives because the road curves,
  the cloth moves because she turns); end on the held product.
- Layer 3: the real item is a reference with a role and is a "holds"
  field; an invented side or view is never in the spec.
- Layer 4: measured quantities (a lens, a height, a road's length)
  replace "premium" or "sleek".
- Layer 6: the accept rows below are the check; name the fault, then
  the layer, never reword and retry.

## Cars

### Shots that land

1. A static hero: the client's own photograph as the still, a slow push-in
   or a 90-degree orbit of 5 seconds, light constant [judgment].
2. A plate and composite: the road, the dusk sky or the showroom generated
   empty, the real car laid in with shadow and reflection (the film editor).
3. A detail close-up: a wheel arch, a headlamp, a stitched seat, slow.

### Shots that fail

- A car driving fast: smear, wheels that do not turn, a body that morphs.
- Logos, badges, licence plates and dashboard screens: lettering, and a
  real plate is a legal and privacy matter [judgment].
- Reflections that show a different car; a symmetrical front that
  changes between frames.
- The wrong model year or trim: a different car from the one sold.
- A driver's hands on the wheel, or a face through the windscreen.

### Spec facts that matter (layer 3)

- The exact model, trim and colour name, but only as a check: the car comes
  from the reference, never from the words [judgment].
- Surface and light: "wet asphalt at dusk, sodium street light from the
  left"; reflections follow the plate.
- Speed from the edit: a cut, a speed ramp, a blur added in post.

### Accept rows

- Wheels, grille, lamps and body lines equal the client's photograph.
- No lettering anywhere: badge areas read as the client's own image.
- No plate, or a blank plate.
- The car keeps its colour in every frame; one car only.

## Fashion

### Shots that land

1. The garment on an invented model, standing or in a slow half-turn, from
   the garment's own flat-lay or packshot references [judgment][S3].
2. Fabric in slow motion: a hem, a sleeve, a scarf moving in a gentle
   breeze, close, 4 to 5 seconds.
3. A stills sequence of poses for the edit to cut: stills are cheaper and
   safer than film.
4. A product still: a bag, a shoe, a watch at rest on a surface; the watch
   face and clasps from a photograph.

### Shots that fail

- Walking toward camera at speed (feet, legs).
- Fine jewellery, watch dials, embroidery and Arabic calligraphy
  embroidery: composite or photograph.
- Hands adjusting a cuff or a hijab pin.
- A real model's or creator's face without consent (see [people and
  consent](../playbooks/people-and-consent.md)).
- Garments that change cut or colour between frames; a pattern that does
  not repeat.

### Spec facts that matter (layer 3)

- Name the garment as the maker does (an abaya with open front, a
  kandura), its fabric, cut and colour, and bind it to a reference image
  [judgment]. A kandura or an Emirati abaya is shown flat, on a form or in
  the client's own photograph, never on a generated person. Dress is described
  in plain, specific terms (see [dress and
  settings](emirates-dress-settings.md)).
- Pose and gaze in words; hands at the sides, holding a bag by its handle,
  or out of frame.
- Light: soft window or softbox; colour accuracy matters, so the grade is
  checked against the garment's photograph.

### Accept rows

- Garment cut, length, sleeve, neckline and colour equal the reference.
- Pattern or embroidery is plausible and consistent between frames.
- Dress is modest and as specified for the audience; nothing unintended
  shows.
- Hands: not visible, or five clear fingers.
- The model is invented, consistent between shots, and not a real person.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Pick the route by what must be exact:

- A car with a specific badge, wheel or paint scheme: composite the real
  photograph onto a generated scene, or shoot; a model changes small
  shapes and print.
- A garment with a pattern, print or label: photograph the garment;
  generate only the setting or the motion around it.
- A fashion mood film with no exact garment: generate, with a style
  lock.
- Near alternative: describe the model of the car in words. Wrong;
  the model invents details the brand would reject.

## Decision rule

If the brand would reject a wrong detail, the real photograph
carries it. Generate only what no one will check against the product.
