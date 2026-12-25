# Continuity: the sheet and the method

Read before planning a sequence of generated
shots that must look like one world.
The agent writes and keeps the continuity sheet and checks stills
against it. The system generates the shots from the sheet or uses the
client's own footage. A detail the sheet
or a still does not confirm is treated as changed (the safe default):
the shot is regenerated or cut away, never assumed to match.
Wardrobe, props and the look of the set:
[production-design.md](production-design.md). The request craft for
generated pieces, including keeping a character, product and scene
consistent, is in the `media-generation` pack
(`references-consistency.md`); only the planning is here.

Verified: 2026-12-06. All of it is judgement from working practice,
[judgment].

## What must stay the same, and what the sheet tracks

One row per shot, one block per scene. Fields:

1. **People**: appearance, clothing, hair, accessories, glasses,
   jewellery, watch, name tag, position in frame and who stands where.
2. **Product state**: new, used, full, half, open, closed, level of
   liquid, what is on the plate; the label side facing the camera.
3. **Screens**: what is on every screen in shot, the time shown, the
   battery and signal icons, the open app, the version.
4. **Hands and objects**: which hand holds what, the position of a cup,
   pen, phone, door; what was moved between takes.
5. **Light**: direction, colour (warm or cool), hardness, time of
   day, which lamps are on.
6. **Weather and sky**: sun, haze, cloud, wet ground, shadows, heat
   shimmer; time and date.
7. **Direction**: camera side of the line, screen direction of each
   mover, the eyeline of each person
   ([framing-composition.md](framing-composition.md)).
8. **Chronology**: where the shot sits in the story's time and in the
   action (before or after the cup is poured), and the order shot on the day.
9. **Location details**: background elements, signs, plants, open or
   closed doors and curtains.
10. **Sound**: background sound level and type (air conditioner, traffic)
    so the edit can match room tone.

## Continuity rules a senior applies

- Match on the action: the second shot of a movement starts at the
  position where the first ended
  ([framing-composition.md](framing-composition.md)).
- Do not change the light direction inside a scene; if the sun moves,
  move the subject, the camera or shoot another scene.
- A small break hidden by a cutaway is acceptable; a break in a hero
  shot (the product, the face, the screen) is not.
- Eyelines and screen direction: keep the person's look and the
  mover's direction the same side across cuts.
- Time of day in a story of one day: dawn, noon and dusk look
  different; plan three light states, or shoot all in one band.
- Weather: heat shimmer and haze change between hours; for the UAE's
  midday haze see [light.md](light.md).

## For a sequence of generated shots

A generated sequence drifts unless the plan fixes its elements. The
agent plans; the request wording and the attempt budget are in the
`media-generation` pack; a generated step is attempted twice at most
and the first request must count.

1. **Choose one master**: the first accepted still of the character,
   product and scene, with an id (`M-char`, `M-prod`, `M-scene`).
2. **Describe each element once**, in one block of words (age,
   build, clothing, product colours and shape, the label to be added
   later, the light direction and time of day), and reuse the block
   word for word in every shot's request. Done when two shots share
   the same block.
3. **Use references**: the still of the master as the reference image
   for the next shot, where the tool allows it
   (`media-generation`, `references-consistency.md`).
4. **Fix what the model must not invent**: label, lettering, logo,
   screen content, a number; keep them out of the request and add
   them in the edit (`never-in-a-request.md`).
5. **Sheet for each generated shot**: the same ten fields, filled
   from the request (what you asked for) and checked against the
   accepted output (what came back): hands (count of fingers), clothing
   details, product proportions and colour, the screen, background.
   A model changes things silently.
6. **Check across shots** on stills side by side: face, clothing,
   product colour, background, light direction, scale. Whether
   motion, speed and sound match between clips is `viewer-or-check`.
7. **If a break is found**: the step is attempted once more at most,
   with the second-attempt rule; if it still breaks, cut or change the
   shot, or use the client's own footage
   ([worked-decisions.md](worked-decisions.md), decision 7). Do not plan a fix
   by repeated attempts.
8. Real people and likenesses: a generated likeness of a real person
   needs written consent ([ai-video.md](ai-video.md)).

## The sheet as a template (one shot)

```
Shot: S04   Scene: 2   Day/time: shot day 1, 10:20   Order shot: 7
People: Layla, dark apron, hair tied, no watch, stands left
Product: bag sealed, label front, roast date 12 Dec visible
Screen: none            Hands: right hand holds the cup, left on table
Light: window left, warm-neutral, soft; ceiling LEDs off
Weather/sky: clear, slight haze    Direction: camera right of line,
  Layla looks right
Chronology: before the pour    Location: shelf behind, two bags
Sound: roaster hum low    Reference stills: S04-a, S04-b
Breaks found: none        Hide with cutaway: n/a
```

## Failure modes

- Stills taken after the set was moved: take them first.
- The sheet written at wrap from memory: write it on the day.
- A glass level, a watch or a screen time that jumps between shots: the
  commonest break; the first fields to check.
- A generated sequence where each shot was described anew: reuse the
  block.
- The sheet kept for the shoot but not passed to the edit: send it with
  the footage ([video-editing](../video-editing/SKILL.md) owns the
  conform).

## Choosing

Deepened 2026-12-14.

- A run of generated shots: a character and product sheet from
  stills, and regenerate or cut away when a detail does not match; not
  assume it matches.
- A screen in shot: freeze the time, battery and open app; not
  whatever the phone shows.
- Near alternative: fewer cuts, when a sheet costs more than the risk.
