# Day for night and time-of-day shifts

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

When you need X, read from the line of Y:
- The recipe and its numbers: "The recipe".
- What goes wrong (sand turns grey, sky stays bright): "Traps".
- How to shift dusk, golden hour and midday: "Time of day".
- Whether to grade a night or reshoot or generate it: "Choosing".

## When to use

Use when a shot exists in daylight and the film needs night, dusk or a
warmer hour, or when a generated clip lights the wrong time of day.
Matching to a reference frame is `../../playbooks/match-shots.md`;
generated footage faults are `../../frameworks/generated-footage-
faults.md`; sand and sky bands are `memory-colours.md`.

## What the craft is

On film, day for night underexposes the scene by about two stops, adds
a blue tint, and usually adds further effects to sell the night; on
set a neutral density filter darkens the shot and the sky is darkened
or kept out of frame [S7023]. In post the same four moves apply:
darken, desaturate partly, push colour cool, and keep a few warm
practical lights alive.

## The recipe

Rule: work in linear light (or a scene-referred space,
`aces-transforms.md`), in this order.
1. Exposure down 2.0 to 2.5 stops.
2. Saturation to 70 to 80% of the day value (not 50%).
3. Gain by channel: red x0.88, blue x1.18 (a cool push).
4. Add practical lights back with a soft mask, warm, at day levels.
5. Windows and the sky: darken the sky harder (a gradient to
   three or four stops down); a bright day sky in a night shot is the
   first thing a viewer sees.
6. Check shadows: noise rises with the lift; do not lift the lowest
   10% of the scale.

Ran here (Python 3.13 with numpy; six patches converted to linear
light, exposure and desaturation applied, channel gains applied,
converted back to sRGB codes). Codes are R, G, B on 0 to 255; sat is
HSV saturation; luma% is relative luminance as a percentage of white:

Three settings: A is -2.0 stops, 80% saturation, gains .9/1/1.12;
B is -2.5, 70%, .88/1/1.18; C is -3.0, 50%, .8/.95/1.3.

- Sand (day luma 38.9): A 95,86,69 sat .27; B 78,73,63 sat .20; C
  61,60,60 sat .02.
- Sky (26.0): A 48,72,114; B 42,61,96; C 36,49,79.
- Foliage (10.3): A 26,50,26; B 23,41,24; C 20,31,25.
- Skin (27.8): A 88,70,60 sat .32; B 72,59,54 sat .25; C 55,49,51
  sat .11.
- White wall (78.5): A 117,123,127 luma 19.4; B 98,104,111 luma 13.7;
  C 79,86,99 luma 9.2.

What it shows:
- Setting B (-2.5 stops) is the recommended start: sand keeps a hue
  (sat .20), skin keeps its warmth (.25), the white wall reads a cool
  grey at 13.7% luma.
- Setting C (-3, 50%, blue x1.3) turned sand to 61,60,60:
  a neutral grey. Sand, which carries the sense of place in a desert
  film, is gone. Never push both desaturation and blue gain that far.
- Skin at the aggressive setting reads as 55,49,51, grey-mauve and
  lifeless: faces must be kept warmer than the room (key skin by a
  mask and bring back 5 to 8 saturation points) [judgment].

Depart when: the shot is a clean interior, a driving shot with the
sky out of frame, or a street with lit signs; then use the lighter
setting A. Depart the other way for a deep-night desert shot with
no lights: darken to -3 and keep the saturation at 70%.

## Traps

- A sky left at daylight value, or clouds lit from below with no
  lamp source. Remove or darken it.
- Hard shadows from the sun are still on the ground; a night has no
  strong cast shadow. Soften with a blurred, lower-contrast
  layer, or choose shots with soft overcast light.
- Cars, water and glass: highlights stay specular; keep a few at
  full level or the night looks dim, not dark.
- Skin and sand grading to grey (see the table).
- Banding in dark gradients after the lift: work in 10-bit or higher,
  add grain after (`looks-catalogue.md`).

## Time of day

Moving the same shot toward another hour is a temperature and
exposure move. In mired, 1,000,000 divided by kelvin:
- Midday sun (about 5600 K, 179 mired) to golden hour (about 3500 K,
  286 mired) is a shift of 107 mired warmer [judgment on the target].
- Midday to blue hour (about 9000 K, 111 mired) is 68 mired cooler.
- Exposure: golden hour -0.5 to -1 stop with a vignette; blue hour -1.5
  to -2.5 stops.

Rule: add a warm kicker (a rim light of the sun on one side) to sell
golden hour; flat warm everywhere looks like a filter. Trap: shadows
that stay blue-white at golden hour; they should turn cooler than the
light, not neutral.

## Choosing

- A real shot at dusk was missed and the client's film needs a night
  street scene: generate it, or ask the client to re-film, first;
  day-for-night is the fallback.
- A static or slow product shot against a plain background: day for
  night works cleanly with a lighter recipe.
- A person walking through a sunlit market that must read as night:
  not suited; shadows, sky and crowd light give it away. Ask for a
  re-film or generate it with a night prompt (`../../../media-generation/
  SKILL.md`).
- A generated clip with the wrong hour: grade it by the recipe, then
  check its lighting direction against the story.
- Not suited: any day-for-night on dialogue closeups of dark skin,
  where the lift needed to hold the face brings noise and grey.
