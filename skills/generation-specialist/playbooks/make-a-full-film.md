# Playbook: make a full film

Verified: 2026-12-10

## Trigger

A film of more than one take: a brand film, a story, a series of scenes,
anything with the same person, product or place returning after a cut.
The study behind this playbook is `docs/research/ai-film-1.md`; its
numbers are the makers' own and move monthly.

## Inputs

Signed `production-plan`, `creative-brief`, `video-brief`, the client's
own product pictures (their website or files: that is the real product,
`LEDGER.md` 4da), place references, the casting line,
[AI characters](ai-characters-across-shots.md),
[references](references-and-consistency.md),
[product and place fidelity](product-and-place-fidelity.md),
[film from a still](film-from-a-still.md).

## Steps

1. Plan on paper first. List scenes, then shots (a 2-minute film is 15
   to 25 shots), and for each shot the character, the product and the
   place in it. Done when every shot row names its entities and the list
   is the reference map for the steps below.
2. Write the continuity sheet (one per film) with a block each for
   characters, products, places, wardrobe, light, lens and grade, every
   block with its reference ids and, where trained, its identity id.
   Done when no shot row names an entity the sheet lacks.
3. Build references before any shot, in this order:
   - Characters: sheet and turnaround (front, three-quarter, profile,
     back), then a full-body picture; see the character steps in
     [AI characters](ai-characters-across-shots.md).
   - Products: the client's own pictures as the source; where they are
     missing, ask and stop ([stall plan](stall-plan-no-photographs.md)).
   - Places: one empty wide establishing picture per place with the
     light source clear and three or four easy-to-spot details; later
     angles are checked against it.
   Done when each reference is an asset with an id.
4. Train identity for any character in more than one scene: Higgsfield
   Soul ID (about 20 to 80 pictures, 960 px or more, varied angle and
   light) saved as an Element, or a character LoRA on RunPod when the
   model or cost needs it. Retrofitting after shots exist costs more
   than training first. A trained identity is a likeness: it is an AI
   character's, never a real person's without the consent rows. Done
   when the identity id is on the sheet and a three-picture test shows
   the same person.
5. Storyboard each scene as stills in one generation (4, 6 or 8
   frames) so face, room and light are one set. Fix blocking here, not
   in video. Done when the person who signs has approved the stills.
6. Shoot each shot from an approved still: the still carries face,
   dress, place and framing; the prompt carries action and camera only.
   Generate the hardest shot of a scene first; if it holds, the rest
   usually do. Done when each shot row names its start still.
7. Chain by frames. A shot may start from the previous shot's last
   frame; where both ends are known, use first and last frame. Chain two
   or three shots, then restart from a fresh approved still, not from the
   last frame ([chaining](references-and-consistency.md)). Done when
   each chain has a length and a reset point in the plan.
8. Hold light, lens and grade per scene, not per shot: one hour, one
   light direction, one lens family, one palette for every shot of a
   scene; change them only at a scene change and say so in the row.
9. Run the drift check on every accepted shot: first, middle and last
   frame against the sheet (six face markers, hands, dress colour,
   product shape and label, place landmarks). A drifted shot returns to
   its still; it is not patched with a blur or a clone.
10. Product pixels are composited, not drawn: the client's own picture
    is placed over the frames, tracked, so label and logo are never
    redrawn; for a turning shot build a 3D model from the client's
    pictures for pose and motion, and composite the real pixels
    ([product and place fidelity](product-and-place-fidelity.md)).
11. Return the shots to the film editor with the sheet, the shot list
    by entity and each shot's start still, so the cut is checked for
    continuity: see the film editor's
    `cut-for-continuity` playbook.

## How long a film can run

- One generation: 4 to 15 seconds is the controlled range; makers say
  identity and light fall away past about 30 seconds.
- One scene: 3 to 6 shots from one scene storyboard.
- One film: shots of 4 to 8 seconds, so a 30-second film is 5 to 8
  shots and a 2-minute film 15 to 25. There is no single long take.
- Past about 20 shots, or a long gap before a character or product
  returns, compare every return with its first accepted appearance
  (the first clear picture sets the ceiling for all that follow).
- Past 3 chained shots, reset from a fresh approved still.

## Decision points

- One character in a single shot only: skip training, use the sheet.
- A model offers multi-shot in one pass: use it for coverage inside
  one scene, with the sheet bound to the subject; still draw the
  boundaries of the film yourself.
- Give each character one or two bold, simple, repeatable markers (a
  hair shape, a scar, a colour of jacket): the best-held characters in
  the makers' own films had them.
- A scripted pass: references plus a story outline can be turned into
  a shot-by-shot script and run as one multi-shot generation inside a
  scene; check it as any other shot, then cut it.
- Face drifts in an otherwise good still: edit the still with a second
  image model rather than starting over, then re-test.
- Two characters in one scene: a sheet each, each named in the prompt,
  plus the place; if they blend or swap dress, split the shot.
- The reference is weak: replace it before shots are made; the
  weakest reference sets the ceiling.

## Output

The continuity sheet, the shot list by entity, the chain plan, and
`generation-plan` rows with start still, references, drift accept rows.

## Failure modes

- Describing the person again in each prompt.
- Starting from text where a still exists.
- A new hour, lens or palette inside a scene.
- A long chain with no reset.
- A label or logo redrawn by a model.
- Training identity after the shots exist.

## Effort

Half a day for sheet, references and storyboard of a 30-second film;
ten minutes a shot to check.
