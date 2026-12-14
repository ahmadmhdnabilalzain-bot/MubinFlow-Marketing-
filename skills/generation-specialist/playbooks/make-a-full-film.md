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
   Soul ID (we use 10 to 30 pictures [judgment]; the maker allows 1 to
   100; see `skills/higgsfield/soul-models.md`; 960 px or more, varied
   angle and light) saved as an Element, or a character LoRA on RunPod when the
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

## Choosing

- Still first, then film from the approved still: every shot where the
  look must hold.
- Chain by frames for two or three shots, then reset from a fresh still.
- Trained identity: any character in more than one scene.
- Product pixels composited, never drawn.
Near alternative: one long text-to-video take; fails on drift and
cannot be repaired in the edit, so not for a film over a few beats.

## Planning the money and the time

Source: `docs/research/ai-film-2.md` (BKFILM master guide, pp. 10 to 12).

- Plan on usable seconds, not clips made. For each shot class (a locked
  reaction, a continuous physical action, an insert, a wide) write low,
  typical and high attempt counts and the seconds each yields; a
  10-second generation may give one valuable second.
- Make one proof scene first: two angles, a change of performance, a
  sound change, from reference to export, watched at speed. Count
  hours, attempts and usable seconds, then price the rest from them
  and keep a reserve for pickups.
- Review time is a cost: sorting takes can cost more than making them.
- Every shot uses the best model for its kind: see
  [choose the model](choose-the-model.md). There is no cheap or draft
  model pass and no ladder of cheaper models.
- Size: the film is made at the platform's delivery size. No 4K unless
  the client's brief asks for it in writing; no upscale step by default.

## Before the shot, and for each shot

1. Scene brief before any generation: scene id, the one change the scene
   delivers, whose point of view, essential action, sound cue, target
   duration, open questions. Done when the row is filled.
2. Map the room before coverage: a rough plan with doors, windows,
   furniture, the actors and the camera side of the axis; mark eyelines
   on the wide and set each reverse from the same side. A reverse that
   shows a different room is made again from the plan.
3. Storyboard as one 3 by 3 sheet in edit order and ask what each cut
   adds before more angles are made.
4. Two prompts per shot: a still brief (subject, framing, light, space)
   and a motion brief (what moves, in what order, what the camera does,
   what stays fixed). Keep the chosen still linked to each take.
5. One job per reference: one for the face, one for dress, one for the
   room. Name which reference belongs to which person.
6. A shared style header (look, light, palette, lens) at the top of every
   prompt of a scene, then a self-contained shot description; the shot
   prompt can use seven parts: role, style, characters, scene and
   camera, numbered action, technical limits, and a KEEP line.
7. One clear camera task per shot; split linked actions across shots;
   time the action relative to the cut (it lifts in the first second).
8. Take log for every take: scene-shot, take, still, model and version,
   motion prompt, usable in and out, select or hold, reason.

### Prompt templates by kind of piece

Source: `docs/research/ai-film-2.md` (AI Video Creation Guide A-Z, pp. 1
to 3). Image prompts run in this order: subject, environment, style,
lighting, camera angle, details. Use the template that fits the piece,
for the still brief and then for the motion brief:

- Ad: subject, transformation or action, environment, lighting,
  emotion, camera movement, style, level of detail.
- Short-form hook: hook visual, fast motion, trend element, camera
  style, lighting, loop effect; the hook is in the first second.
- Luxury, hospitality, jewellery, fashion: one minimal subject, a premium
  setting, soft light, slow motion, texture, one elegant angle.
- Brand story: character or product, scene, emotion, lighting, camera
  angle, depth, atmosphere.
- Motion brief: camera movement, subject motion, environmental effects,
  speed, mood.

Make 3 to 5 stills of a concept, pick the clearest composition, then
the video. A one-line prompt gives generic output; add the elements.

### Start image, edit, then propagate

- The start image defines identity: later frames drift toward it, so
  make it clean, high quality and the right framing. Image first, then
  video; text straight to video is for shots with no entity to hold.
- If the start frame is wrong in a detail (a face, a colour, a prop,
  a swapped subject), edit the first frame with an image editor and
  run the video again from it; do not repaint the moving frames.
- Pose and path: to move a person along a known action, or the camera
  along a known path, use motion transfer from a reference clip or a
  camera-path control, with the character's still as the identity
  (our connector offers `motion_control`). Hands and hidden body parts
  are weak; keep them out of the move. A real person's clip as the
  motion source needs consent.

### Faults and fixes

- Flicker or frame-to-frame change: anchor on the first frame, shorten
  the shot, one camera task, ask for the one move; or take another take.
- Several people acting on each other or on objects: split into
  singles and an insert, and cut; do not ask one clip for the contact.
- Text and layout in an image (signs, labels, price lines): never
  asked of a model; composite it.
- People look generic or biased toward one look (skin tone, age): name
  the markers on the sheet, use a reference and check each face
  against the casting line; do not accept a default face.
- Long clips lose identity: shorter shots and the reset plan.

### The audit trail

For each film keep who prompted, which model and version, the
references and their source and consent, the post steps, and the
labels. It is our protection if a claim, a likeness or a source is
questioned later. Keep it with the master and the take log.

### Pace by shot class

Establishing shots 3 to 5 seconds; dialogue and action 2 to 3 seconds;
close-ups on a feeling 3 to 4 seconds; a scene change may hold longer.
A film of 1 to 2 minutes is about 10 to 20 shots (makers' numbers).

### A payoff that looks cheap

Do not regenerate it again and again. Change the viewpoint or cut so the
effect is implied (a reflection, a reaction, the smoke and not the
fire), and let sound carry it. A good reaction can also hide a seam.

### Sound

Sound is built as separate tracks: dialogue, effects, music, and a
continuous room tone so angle changes feel continuous. One rule: the
model's audio is off in the field; each shot prompt still names its
own sound in a line and says "no music, no speech" as an exclusion;
the bed is laid by the sound designer in finishing, never by the
model. Why name it: clips whose prompt named the sound scored 5.6 on
sound against 3.4 for those that did not (S89, 65 clips against 18,
`../frameworks/sound-method.md`). Hand the editor a spotting list.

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

## Past 30 seconds, and one shot that fails

- Seedance 2.5 stops at 30 s; Happy Wan runs to 45 s, but 45 s is a
  ceiling and never a target. Past 40 s a single clip is a proof,
  not the plan: when it fails an accept row, the fall-back is the
  chain. Split into shots of 4 to 8 s, each opening on its accepted
  still with the last pose carried in words
  ([characters](ai-characters-across-shots.md), step 5), and reset
  from a fresh still after three shots. Done when the plan shows
  the chain, its shot lengths and its reset points.
- A cut cue on every shot row, the last one too: "cut on" the
  action, object or pose that ends it, and the pose the next shot
  opens with. Count cues against shots; a row with none is not
  ready.
- One failed shot in a long film is made again alone. Take its row,
  its start still and the unchanged design block, change one thing,
  and generate that shot only. Do not touch the accepted shots.
  Then check its first frame against the previous shot's hand-over
  pose and its last frame against the next shot's opening pose.
- Take log: one row for every take, the failed ones too, with the
  one change made from the take before. A take without a row is
  not counted in the attempts.
- Model-switch rule: switch the model for that shot only, never
  for the film. Switch when two takes, each with one different
  change, show the same fault and the fault table
  ([fault causes](../frameworks/fault-causes-film.md)) puts the
  cause in the model's behaviour, not the prompt. Choose by
  [choose the model](choose-the-model.md); never a cheaper or draft
  tier. Log the switch and check the new take against the design
  block, since the look may move. Attempt 2 is the last; the
  Creative Director signs a third.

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
Each row's ratio is a setting in the plan block, never words in the
prompt ([method N6](../frameworks/prompt-method.md)).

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
