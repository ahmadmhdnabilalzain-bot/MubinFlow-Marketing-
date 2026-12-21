# Craft: lighting set-ups to ask for, and how to check them

Verified: 2026-12-21

Read when a plan or prompt must say how a shot is lit. The reasoning
about emotion, colour temperature and the sun over Dubai is in
`../../film-producer/frameworks/light-design.md`; this file gives the
set-ups as prompt patterns, per model, with checks. Numbered lines:
[index](craft-camera-colour-index.md).

## The classic set-up, as words

Three-point lighting uses a key (the main light, often 30 to 45
degrees to one side of the camera and above), a fill (softer, from the
other side, to lift the shadows) and a back light (from behind, to
trace the edge and lift the subject off the background) [S40216].
Models do not place lamps; they match the look of the words
[judgment]. So ask for the result, not the rig.

Rules of the lines (ids CAM-LT):

- CAM-LT-1. Name the key by where it comes from and how soft it is:
  "soft window light from the left", "hard midday sun from above".
- CAM-LT-2. Name the contrast: "gentle fill, soft shadows" for
  beauty and health; "deep shadows, one pool of light" for drama.
- CAM-LT-3. Ask for separation: "a soft rim of light on the hair and
  shoulder" lifts a person off a dark background [S40216].
- CAM-LT-4. One light story per scene. Warm window light and cold
  office light in one frame is a plan, not an accident.
- CAM-LT-5. Name the colour temperature as a mood, not a number:
  "warm tungsten glow", "clean daylight", "cool blue dusk".
- CAM-LT-6. Keep skin honest: "natural skin tone, soft highlights",
  never "glowing" (which becomes plastic) [judgment].

## Set-ups as prompt phrases

- Beauty, clinic, skincare: "large soft light from the front-left,
  gentle fill, even skin tone, a soft rim of light".
- Window portrait, café: "soft daylight from a window on the left,
  warm bounce from the table, quiet shadows on the right".
- Product on a plinth: "one large soft box above and in front, a
  strip of light along the left edge, a dark falloff behind".
- Dramatic reveal: "one hard light from the side, deep shadows, a thin
  rim of light on the edge of the object".
- Golden hour exterior: "low warm sun from behind and to the side,
  long soft shadows, a glow on the edges".
- Night street: "practical lights only: shop signs, car lights; wet
  ground reflections; a cool sky fading to dark".
- Interior property: "natural window light with a gentle fill so the
  room is bright, even and open; no harsh hotspots on the floor".
- Mixed light: say which one wins: "warm lamps in the room, cool
  daylight from the window, the lamps dominate".

## UAE light notes

- Midday sun is hard and high: ask for a shaded or diffused source on
  people, or plan the shot at the golden hours (see the computed
  hours in light-design) [judgment].
- Haze and dust soften the skyline: "a soft hazy sky" is true to the
  place; a razor-clear sky is a different look.
- Indoor malls and clinics have white, cool light; for a warm brand,
  say "warm key light" and expect to correct it in the grade
  ([colour and looks](craft-colour-and-looks.md)).
- Desert and dune light: low sun, long shadows, warm sand bounce.

## Prompt patterns per model

Muse Video 2.0 [S31]:

- The light is a short clause after the setting: "... in a bright
  clinic, soft light from the front-left, gentle fill, natural skin
  tone ...". Keep it to one clause; long light essays are ignored.

Happy Wan [S31]:

- Put the light into the world block once, then a short note per shot
  only when it changes: "Shot 4. The light turns warmer as the sun
  drops; the rim on the cup glows."
- With a first frame, the light is already set by the picture: do
  not restate it; write only what changes.

Nano Banana 3 [S31]:

- Light is where it is strongest: ask for the set-up in the first
  two lines. Make the lit still first, then use it as the reference
  for the film so the light carries [S3].

## Checks a reviewer can apply

1. Is the key light in one direction? Shadows fall the same way on
   every object [judgment].
2. Are the whites and skin neutral for the stated mood?
3. Does the person separate from the background (rim or contrast)?
4. Do the highlights hold detail, or are faces and white packs blown?
5. Is the light the same in the first and last frame of the clip?
6. Does the light match the neighbouring shots (CAM-CT lines)?

## Failures and fixes

- Shadows fall two ways: two keys. Name one source and one direction.
- Plastic skin: "glowing, flawless" in the prompt. Replace with
  "natural skin tone, visible texture, soft highlights".
- The product vanishes into the background: no separation. Add an edge
  light or a darker or lighter background, one phrase.
- Flat, even light: no direction was named. Name the key side.
- The light drifts across a clip: say "the light stays constant".
- A hard hotspot on a glossy pack: swap "hard light" for "large soft
  light"; keep a strip of light for the edge.

## Choosing

A face: large soft key plus gentle fill. A pack: soft box plus edge
strip. A mood: one hard source plus deep shadow. A place: natural
window or golden-hour sun. Near alternative: "cinematic lighting" for
everything. Right for nothing; it names no direction, no softness and
no contrast.

Sources: S40216 three-point lighting; S3 reference practice; S31 model
fields. Guidance for craft, not a guarantee of a model's output.
