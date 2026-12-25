# Continuity: the sheet and the method

Advice only: shoots are not a service we sell.

Read before a shoot with more than one set-up or day, and before
planning a sequence of generated shots that must look like one world.
The agent writes and keeps the continuity sheet and checks stills
against it. Where there is no shoot, the system generates the shots
from the sheet or uses the client's own footage. A detail the sheet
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

## The method on a shoot

1. **Before**: from the storyboard, list per scene the facts that
   will change (a glass fills, a plate empties, the sun moves). Done
   when each has a row and a start and end state.
2. **Reference stills**: at the start of each scene a person photographs
   the wide, the main subject, the props and the screens, with the
   sheet's shot id in the file name. Done when every field above has a
   still or a note.
3. **Between takes**: the system compares each take's still with the
   previous one: hands, object positions, glass level, screen,
   clothing. Done when it records "match" or "changed: <what>". A
   take it cannot confirm is "changed": reshoot is not planned; the
   shot is regenerated or covered by a cutaway.
4. **Resets**: prop and product resets are listed (new cup, re-fill,
   wipe the table); duplicates are ready
   ([production-design.md](production-design.md)).
5. **At wrap**: the sheet is saved with the stills in one folder named
   by the date and the scene; the agent compares stills for obvious
   breaks and lists them. Done when every scene has "no break found on
   stills" or a list.
6. **For the edit**: a note on each shot says what may be hidden by a
   cutaway and what must be reshot; break found in the room is fixed
   in the room.
7. What a still cannot show (a wobble, a change in motion speed, a
   sound change) is `viewer-or-check`; the agent never says it
   watched the takes.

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
- Chronology: shoot a scene in an order that does not need a
  deliberate break (a glass that fills: shoot the full glass last, or
  use a second glass).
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
- Two days of shooting with two light states: re-plan the scene.
- A generated sequence where each shot was described anew: reuse the
  block.
- The sheet kept for the shoot but not passed to the edit: send it with
  the footage ([video-editing](../video-editing/SKILL.md) owns the
  conform).

## Worked mini-example (Daleel Home Care, a two-day service shoot)

A technician services a unit in an Abu Dhabi villa across two days.
The sheet records: the technician's uniform and name tag, the
unit's panel on or off, the filter's state (dirty before, clean
after), the screwdriver in the right hand, the sun at the window
(morning on day 1, afternoon on day 2 shifts the light direction: the
scene is shot in the morning both days), and a duplicate filter for the
"before" shot. The system compares a reference still before each take; the
agent compares the end-of-day stills for breaks and finds the tag
turned the other way: a cutaway of the filter hides it in the edit.

## Choosing

Deepened 2026-12-14.

- A one-day shoot with one location: a sheet with people, product
  state, screens and hands per shot; not a full script supervisor
  report.
- A two-day service shoot: the full sheet and a photo of every set-up
  at the end of day one; not memory, which fails on the second
  morning.
- A run of generated shots: a character and product sheet from
  stills, and regenerate or cut away when a detail does not match; not
  assume it matches.
- A screen in shot: freeze the time, battery and open app; not
  whatever the phone shows.
- Near alternative: shoot each scene in one go, when the budget cannot
  carry a sheet; fewer cuts, fewer continuity risks.
