# Playbook: AI characters held across shots

Verified: 2026-12-10

## Trigger

Any person appears in a film, a picture set or a creator-style piece.
Every person the agency makes is an AI character; the client has
accepted this (LEDGER 4cq). The job is to make the same character return
in every shot, version and language.

## Inputs

`creative-brief`, `production-plan`, the casting line (age band, build,
dress, setting), the Emirates frame
([dress and settings](../frameworks/emirates-dress-settings.md)),
`compliance` guidance, [people and consent](people-and-consent.md).

## Steps

1. Write the character sheet once, before any shot: a name, an id, age
   band, build, face anchors (six measurable markers: face shape, brow,
   eye set, nose, mouth, hair line or head covering), skin tone on a
   named scale, dress and its colours, hands (nails, rings, scars), and
   what the character never does. Done when the sheet fits one page and
   has an id.
2. Make the anchor first: a neutral front, a three-quarter and a profile
   from one model, one seed range, no dress change. Done when the three
   agree on all six markers. This is the `references` row for every shot
   ([references](references-and-consistency.md),
   [reference roles](../frameworks/reference-roles.md)).
3. Put the anchor ids on every shot row; give the character's name in
   the prompt, not a new description each time. Done when no shot row
   re-describes the face.
4. Hold light and lens across a scene: a face changes with the lens and
   the light; a different lens, hour or colour of light reads as a
   different person. Done when each shot of a scene states the same
   hour and a lens in the same family.
5. Test drift on every accepted shot at the first, middle and last
   frame against the anchor: the six markers, the hands (count and
   shape), the dress and its colour. Done when the check is written in
   the accept row. A drifted shot is regenerated from the anchor, not
   patched.
6. A speaking character: one voice id for the whole film, one sheet id;
   the Arabic and English versions use the same face and the same
   voice family. See [speech to camera](speech-to-camera.md).
7. Never use a real person's face as a reference unless the consent rows
   hold; never make a look-alike of a public figure; never present an AI
   character as a real customer, a patient or an employee. Done when
   `compliance` has cleared the label.
8. Give the `colourist` the skin tone value and the sheet id so skin
   is held across shots; give the `film-editor` the list of shots by
   character so the cut can be checked for continuity.
9. When a character cannot be held in a shot (a crowd, a profile at
   distance), change the shot: back of head, hands, a silhouette at
   distance, a different size. Do not ship a face you cannot hold.

## Decision points

- The client asks for "real talent" or "no generated people": the
  decision is made: AI characters, held across shots. Say so, with the
  sheet, and ask for nothing else.
- A character must appear in a second film: the sheet and anchor are
  reused; a new face is a new character with a new id.
- A model update changes the face: re-test the anchor before the next
  shot; do not mix versions in one film.

## Output

A character sheet block in the `generation-plan`, and anchor ids and
drift accept rows on every shot with a person.

## Failure modes

- Describing the person in words in each shot: the model averages them.
- A new lens, hour or colour of light mid-scene.
- A hand with six fingers kept because the face is good.
- A character used as a "customer" quote.
- A fallback line that swaps a real place for a generated plate.

## Effort

An hour to build the sheet and anchor; ten minutes a shot after.
