# Playbook: references and consistency

Verified: 2026-12-10 (film study added)

## Trigger

A real product must stay true, a character must be the same in several
shots, or a campaign needs one style across assets.

## Inputs

The client's own pictures (the product from several sides), the accepted
anchor assets, `brand-guidelines`, the `production-plan`. Roles:
[reference roles](../frameworks/reference-roles.md). The existing rule that
a wrong shape, label or colour is a failed attempt, however good the rest:
product fidelity in [media-generation](../../media-generation/SKILL.md).

## Steps

1. Build the anchor set before any shot. For a product: 2 to 4 pictures
   from different sides on a plain ground, even light, at least 1,500 px on
   the long side [judgment]. For a character: one front still and one
   three-quarter still, accepted. For a style: 3 to 6 accepted pictures.
   Done when the set is listed as assets with ids.
2. Make the anchor an asset of the plan, not a loose file: identity and look
   are held by anchor assets and references, not by a number [judgment]. Done
   when each later asset names
   the anchor in `references` and `after`.
3. Give every reference its role and its exclusions (see the roles file).
   Done when no reference is attached without a line in the prompt.
4. Freeze the constants of a series in one block of the prompt: the
   character's dress, the product's description, the light, the lens.
   Repeat the block word for word in every asset of the series; change
   only the variable. Done when two assets differ in nothing but the
   named variable.
5. Choose the reference route by shot:
   - The product is still: hold the real photograph, or image to video from
     it [judgment].
   - The product moves (is poured, held, opened): reference to video, with
     the views as separate images and a line that there is only one [judgment].
   - The product's label must read: composite it after ([composite or
     generate](composite-or-generate.md)).
6. Check each accepted asset against the anchor before the next is made
   (shape, colour, label, face, dress). For a film,
   this check is read from the Gemini watching note and the code
   figures. Done when the reviewer's accept row names the anchor and
   passes.
7. Cap the reference load: 1 to 8 subjects in images and 5 to 10 seconds of
   subject video are the stable range; beyond it stability falls [judgment].

## Decision points

- Drift appears at the third shot: the anchor is the cause, not the
  prompt. Re-anchor from the last accepted still instead of extending the
  extension; extend once or twice, then start afresh from an accepted
  still [judgment].
- A series where each picture is edited from the last: small changes
  (a prop, a colour) may chain; a new room or pose is edited from the
  anchor, not from the previous picture, because each pass can shift
  colour and softness and the shifts add up [judgment]. Audit each
  edit at full zoom before the next one starts.
- Two models in one piece (a still from one, motion from another): the
  still is the anchor; test that the second model keeps the product.
- The client supplies one low-quality picture: ask for more pictures (the
  piece is held) rather than invent the sides [judgment]. Ask for the
  original files sent as documents, since a chat app's photo send
  compresses them, or the packaging artwork file from their printer. Do
  not enlarge a small picture to reach 1,500 px: enlarging adds no label
  detail [judgment]. While it is held, the plate (the scene with an empty
  place for the product) can proceed.
- A character whose likeness is a real person's: consent first, and a
  repeated character reference is a likeness [judgment]; see [people and
  consent](people-and-consent.md).

## Choosing

- Anchor set plus words: a short series (one to three shots).
- Anchor as an asset with a frozen constants block: any series of
  four or more.
- Chain from the last frame: one unbroken movement, at most two joins
  in a row; identity from the original pack.
- First and last frame fixed: where the end state is known.
- Accepted reference views on every shot: a recurring mascot or person;
  no listed model trains an identity (see [mascot across
  clips](mascot-held-across-clips.md)).
Near alternative: a longer prompt; it repairs the tail only and is not
a consistency method.

## Across a whole film

Source: `docs/research/ai-film-1.md`; route in
[make a full film](make-a-full-film.md).

### The continuity sheet

One sheet per film, in the `generation-plan`, before any shot. Blocks:

- Characters: sheet id, six face markers, skin value, dress, hands,
  reference ids.
- Products: the client's own pictures (ids, source address), shape,
  label, colour values, size against the hand.
- Places: the establishing wide (id), light direction, hour, three or
  four spotter details (a sign, a wall colour, a piece of furniture).
- Wardrobe: per scene, with the colour value and a flat-lay picture of
  the outfit as its own reference; changes only where the story says.
- State: damage, dirt, wet, injury and prop condition, by shot; a torn
  sleeve must stay torn until the story mends it.
- Props: an orthographic sheet (front, side, top, back, parts) made
  once from the client's pictures or the design, like a character sheet.
- Light: hour, direction, colour temperature, per scene.
- Lens: focal-length family and aperture, per scene.
- Grade: palette and contrast, per scene; the `colourist` holds it.

Done when every shot row's entities are on the sheet. Each reference
carries its role ([reference roles](../frameworks/reference-roles.md)).

### Held identity

See [Generated characters](ai-characters-across-shots.md). Rule: the sheet
references and an approved still are used together; the references say
who, the still says pose, light and frame. One generation may take many
references, but the stable range is the cap in step 7 above, so use the
fewest that cover the shot.

### First and last frame chaining

1. A shot may start from the previous shot's last frame only to carry
   one unbroken movement on. Who a person is comes from the original
   reference pack, never from that frame. Done when the row
   names the previous shot in `after`.
2. Where both ends are known (the still the shot must reach), use first
   and last frame and let the model bridge them; check the middle, which
   is where the bridge fails, in the Gemini watching note.
3. Extension continues from the previous clip's final second; use it for
   a longer establishing shot, not for action.
4. At most two joins in a row, then reset from a fresh approved still;
   the small errors add up, and the last frame carries them.
5. Start each scene from its own storyboard still, so a scene change
   resets the chain without a visible jump.
6. Before the last frame becomes a start, read the Gemini watching note
   and the code figures for the clip's ending: blur, a changed hand or
   a shifted label starts the next shot wrong.

### Canonical references and accepted continuity

Two kinds, never mixed up: canonical references (the sheet, the reference
views, the client's picture) hold what never changes; the accepted last
frame of the previous shot holds only where the next shot opens (pose,
light, position). A chained shot is written from what the accepted shot
really ended on, not from what the plan expected; record the ending
the Gemini watching note reports in the row. For a hard change, name one carrier
that stays fixed
(a logo, a light source) and bridge it in two steps cut together.

### Light, lens and grade

- One hour, one light direction, one lens family and one palette per
  scene; set them as parameters where the interface offers them, and
  in the frozen block of the prompt where it does not.
- Change them only at a scene change, and write the change in the row.
- A face changes with the lens and the light: a different one reads as
  a different person.
- Give the `colourist` the sheet; the grade is matched across the film
  after, never used to hide a mismatch.

### Limits

- Longer than the controlled range of a model, quality falls: see
  [make a full film](make-a-full-film.md) for lengths and resets.
- The first clear appearance of an entity sets the ceiling for every
  later one: make it the best picture, not the first.

## Quality gate

Anchor assets accepted; every reference has a role; the series block is
identical across assets; each asset's accept row names its anchor.

## Output

`references` and `after` fields of each asset; the anchor assets as rows.

## Failure modes

- Describing the product again in words: the words and the picture disagree
  and the model averages them. Reference it; describe only the setting.
- A reference with a background that comes back into the picture: say not
  to use it [judgment].
- Different lens, light or time of day between shots of one scene.
- A collage of views as one reference [judgment].

## Effort

An hour to build an anchor set; ten minutes a shot afterwards.
