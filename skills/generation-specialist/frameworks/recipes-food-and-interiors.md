# Recipes: food and interiors

Verified: 2026-12-06

Use when the subject is food, drink or an interior. Each recipe gives the
shots that land the first time, the shots that do not, what to put in the
prompt, what to check, and when to composite. Shot ideas by category are
also in `media-generation`; this file adds the generator's side. Craft
judgement unless tagged [judgment].

## The method for these subjects

Nothing here is a prompt to reuse. Build each piece through the
[method](prompt-method.md): intent, beats, shot spec, grammar, dialect,
check. What these two subjects add:

- Layer 1: the proof of taste or of space is something visible: steam,
  a glaze catching light, a room's light path.
- Layer 2: one cause per beat (the lid lifts, the syrup runs, the light
  patch moves across the floor); a hold on the dish or the room last.
- Layer 3: the "Shots that land" lists below are camera and action
  fields already settled for safety; "Shots that fail" are fields to
  avoid. Subject names the dish or the fixed features in parts.
- Layer 5: the dialect is the model's reference role and ratio field;
  see the recipes by model.
- Layer 6: the accept rows are the check; a fault goes back to a layer,
  not to a reword.

## Food and drink

### Shots that land

1. Hero, top-down or 45 degrees, locked frame, steam or a slow garnish
   fall as the only motion. Still first, then a 4 to 5 second film from the
   still [judgment].
2. Close push-in on texture (crumb, glaze, foam), 4 to 5 seconds, shallow
   depth of field.
3. A pour, close, slow, from a vessel already in frame; one liquid, one
   direction; the hand out of frame [judgment].
4. Steam rising over a cup in a locked frame (the cheapest, safest motion).
5. A table spread seen from above with one slow lateral move.

### Shots that fail

- Biting, chewing or tearing with a visible mouth and fingers: faces and
  hands together. Show the food before and after instead.
- A splash, a flame or a flip (fast action, physics).
- Cutting with a knife held by a hand: the hand carries the fault.
- A count of pieces ("six dates"): an unfixed few.
- Steam and condensation drawn so heavily that the label disappears.
- Cultural food as stereotype: an Emirati breakfast with random props;
  describe the actual dishes and vessels.

### Spec facts that matter (layer 3)

- Name the dish as a person who cooks it would: "luqaimat, golden, glazed
  with date syrup, on a white plate", not "Arabic dessert".
- Name vessel and surface (a brass dallah, small finjan cups, a stone
  counter): the model defaults to Western settings otherwise.
- Light from one side, a named time of day; colour of the food stated.
- A packaged product: the tin or bag comes from the client's photograph;
  the plate is generated around it, or the pack is composited.

### Accept rows (pick three or more)

- The dish is the dish named (ingredients visible as written).
- One steam source, rising, no smoke look; one pour, one direction.
- No fingers in frame, or five clear fingers.
- No lettering anywhere; the label equals the client's photograph.
- Colour of the food looks natural: no neon, no grey.
- Dress and setting fit the brief (see [dress and
  settings](emirates-dress-settings.md)).

### When to composite

The pack, a branded cup with a print, a menu item the client sells that must
look like theirs: ask for the client's photograph and lay it in. A restaurant's
own dish: ask for
their photograph and use it as the still; do not invent the dish a diner
will be served, since a picture that misleads is a claim for `compliance`
[judgment].

## Interiors

### Shots that land

1. A wide still of a real room from the client's photograph, with a slow
   push-in of 4 to 6 seconds through the room's centre, light constant
   [judgment].
2. A detail pair: a material close-up, a window light patch, a threshold.
3. Virtual staging by edit: "change only the furniture; keep walls, windows,
   floor, ceiling, geometry and light unchanged" on Nano Banana 3, with the
   hard mask where
   all else must stay unchanged [S3].
   Say in the piece that it is a visualisation (see `compliance`).
4. A concept room that is not a real venue: acceptable as a mood
   picture, marked as illustrative.

### Shots that fail

- A pull-out or a pan that goes beyond the photograph: the model invents
  rooms, windows and walls [judgment].
- Mirrors, glass, TVs and books: reflections and words go wrong.
- Fast moves through a room; a person walking through; kids and pets.
- Straight lines: verticals lean when the model re-draws a wide room; check
  doors and window frames.
- A real tower or view from a window: look-alike skylines [judgment].

### Spec facts that matter (layer 3)

- Materials by name (limestone, brushed brass, oak veneer), light direction
  and time, lens feel (wide, level, eye height 1.2 to 1.5 m) [judgment].
- For a Gulf home: majlis seating at floor level, a mashrabiya screen,
  arched niches, a prayer-time-neutral setting; do not decorate with
  religious text or calligraphy [judgment]; see
  [dress and settings](emirates-dress-settings.md).
- Keep what exists: state the room's fixed features and say "unchanged".

### Accept rows

- Walls, windows, doors and floor equal the client's photograph in
  position and number.
- Vertical lines are vertical; no leaning frames.
- Light direction constant across the clip; no flicker.
- No words on books, screens or signs; no mirror with a wrong reflection.
- Furniture count as written; nothing floats or intersects.

### When to composite

A real unit sold or let: the photograph is the product; the film is a push-in
on it, not a new room. A virtual staging that changes the sale item needs
`compliance` and a visible label. Branded furniture of a client: composited
from their catalogue photograph.
