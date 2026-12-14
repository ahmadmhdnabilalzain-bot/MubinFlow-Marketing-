# Fault causes: film faults, code by code

Dated 2026-12-11. Part of [fault causes](fault-causes.md); the layers and
the five-question trace are there. Counts are mentions across the 81 film
samples that had a fault line. Case rows: [film cases](
fault-causes-cases-film.md). Evidence is "stated" when a sample's own
notes name it, else "inferred"; no cause was tested by generation.

Each code gives: how it looks, the cause chain, the layer, a test that
separates it from its neighbours, the repair, and an accept row to write.

## V1 Morph, warp, flicker on a moving subject (28)

- Looks like: a face, eye, shoulder, neck or fabric edge that bends while
  it moves; an object that becomes another.
- Cause: the model holds identity by pattern from frame to frame. A large
  change of appearance each second (a fast turn, a camera passing close, an
  extreme close-up, a deliberate transformation) is more than it can hold.
- Layer: spec. A transformation asked on purpose (CI06, VI23) is beats.
- Test: the same spec with a slower move or the camera further away. If the
  warp goes, it was the size of change per second.
- Repair: slower move, camera at distance, face small or in profile, short
  clip, an accepted still as the first frame, one lock line naming what
  stays unchanged. For a transformation, show its two ends as stills.
- Accept row: "the face at 0 s and at the last frame is the same person;
  no edge bends in any frame between."

## V2 Clipping and contact (31, the most common)

- Looks like: a foot in the ground, a hand through a bowl, a paw above the
  marble, a horn merged into a frame, a prop inside a body.
- Cause: the model draws surfaces, not solids. Contact is where two things
  must agree, so every contact shown is a bet.
- Layer: spec. Rarely beats, when a clearer end to the contact is missing
  (VI14, HA04).
- Test: crop the contact out of frame, or cut away at the touch. If the
  fault goes, it was the contact.
- Repair: do not show contact where it can be implied; cut on the action;
  make the contact large and brief; one contact per shot; ground the
  figure in a stated surface and light.
- Accept row: "no part of a body or prop passes through another at any
  frame; feet rest on the ground."

## V3 Weightless or rigid motion (14)

- Looks like: a push with no effort, a slap with no recoil, a creature
  that glides, a needle with no inertia, a body that ignores a wave.
- Cause: when the prompt names an action but not its force and effect, the
  model interpolates smoothly. Cause and reaction are two events and only
  one was written.
- Layer: grammar when the reaction was left out (VI08, OT04); dialect when
  a cadence was asked (stepped, stop-motion) and the family returns fluid
  motion (OT06, OT10, CI07).
- Test: add the reaction as its own clause. If it appears, grammar.
  If a held-frame wording is still smooth, dialect.
- Repair: write force and result in pairs ("the glass shatters; the dog
  flinches"); name effort ("shoulders drop as he lifts"); for a cadence,
  pick a family that holds it or build it in the edit.
- Accept row: "each impact shows a reaction within the same second."

## V4 Fluids, fire, particles, granular matter (12)

- Looks like: a stream that freezes, spray that turns to snow at once,
  flames that become a glow, sand that clips fingers, embers that jitter.
- Cause: fine, continuous detail with no solid edge to follow. A change of
  state with no duration (CI08) also lands as a snap.
- Layer: spec (model limit); beats when a state change has no time.
- Repair: one liquid action, slow, close; steam for splash; a flame as a
  steady light; few particles; give a change of state its own seconds; or
  lay the element in motion graphics or a plate.
- Accept row: "liquid, flame or sand does one named thing in the clip."

## V5 The ask was not done (4)

- Looks like: no orbit, no rise, a swap that did not happen, a zoom too
  small to see.
- Cause, by case: the family does not make the move as worded (CI07,
  dialect); two moves asked in one clip and the second dropped (CI23,
  beats); words and references disagree (VI10, grammar); the move is too
  small to register (OT15, spec).
- Test: ask for the missing move alone. If it appears, beats. If not, try
  another family.
- Repair: one dominant move per shot; give the amount (degrees, metres,
  percent); check each family's move list before the plan; make the
  references and the words name the same thing.
- Accept row: "the named move is visible at the named second."

## V6 Jump, pop-in, vanish, black frame (13)

- Looks like: a figure that appears with no entrance, a noodle that
  disappears at the lip, a black flash before a transition, a stutter at a
  dissolve, a flare that pops.
- Cause: the beat list had no entrance, exit or end of contact, so the
  model made one in a frame.
- Layer: beats. Morph joins planned on purpose (SE01) carry this risk.
- Repair: write every entrance and exit ("steps out of the fog from the
  left"); end each contact; cut on action; use hard cuts, not morphs, for
  the joins that must be clean; make the last beat fit the next clip.
- Accept row: "nothing appears or ends without an entrance or exit in
  frame."

## V7 Continuity drift: scale, place, light, count (10)

- Looks like: a flask that changes size, a second bottle with no retrieval,
  a cabin that jumps, geography that changes, a light that shifts.
- Cause: with no repeated tag or lock per shot, each shot is a new draw;
  in a clip of 29 to 44 s the plan carries too many props and cuts.
- Layer: spec for missing locks; beats for long clips and prop state.
- Repair: stable tags repeated in every shot; a lock line for what must
  not change; a list of held props per shot; one light direction per
  piece; stages of 10 to 15 s with end states; declare a change of place
  as a cut. See [reference roles](reference-roles.md).
- Accept row: "the named prop, place and light match at each cut."

## V8 Hands and fingers (4)

- Cause: many small joints that must all agree. Layer: spec, a model
  limit. Repair: out of frame, at rest, small, or one simple object; never
  a fine action. Accept row: "hands: none in frame or five clear fingers."

## V9 Crowds and background figures (9)

- Looks like: dancers that flicker, riders that warp, cloned workers that
  move in step, passers that bend near the lens.
- Cause: each figure gets a sliver of the model's attention; the edge of
  the frame is least stable. Layer: spec.
- Repair: three figures or fewer; backs and silhouettes; depth blur; keep
  figures from the lens edge; plates or the edit for a real crowd.
- Accept row: "no figure repeats or merges; none flickers."

## V10 Literal reading (2)

- Looks like: a drone appears in a shot that was written as drone footage;
  flies on odd paths.
- Cause: a device or style term in the prompt is read as a subject.
- Layer: grammar (CI24, stated). Repair: name the move, not the device
  ("the camera glides low along the bar"); keep the device word out.
- Accept row: "no camera, drone or rig is visible in frame."

## V11 Camera plainer than asked (1)

- Looks like: a plain push-in where a rich move was wanted (SE09).
- Cause: the prompt was a method for any image, with no camera named; the
  model took its default. Layer: intent, since no one decided the move.
- Repair: the brief names one reason for the camera; the spec names move,
  speed, start and end pose.

## V12 Soft, smeared, overexposed or low in detail (10)

- Looks like: motion blur on a hand, a glow that eats an edge, a face lost
  from overhead.
- Cause: fast action with fine detail; glow pushed past the grade; a low
  resolution or a turbo tier. Layer: spec; dialect where the tier is the
  limit (CI20, a turbo tier at 720p).
- Repair: slower; larger; hold glow below clipping; finals in the top tier
  only; grade in post.

## V13 Flicker, jitter, repeated or uniform motion (13)

- Looks like: thin lines that shimmer, strings that change thickness,
  embers and seeds at one speed, a reflection edge that jitters.
- Cause: thin, repeated or high-contrast detail breaks between frames;
  motion with no named variety comes out uniform.
- Layer: spec for the detail; grammar for the uniform speed (SE03).
- Repair: fewer, thicker lines; name a range of speeds; remove the detail
  from frame; de-flicker in finishing.

## Seen in the pack's first-check list, not in the fault lines

The pack's earlier read of 355 clips named three more faults [S89]. They
are traced here with the same method; the rates are in
[sample patterns](sample-patterns.md).

- **V14 Mouth and teeth on speech** (about 1 in 4). Cause: the line is
  longer than the clip, or the face is large during speech. Layer: beats
  (fit the line to the seconds, voice first) and spec (smaller face).
- **V15 Identity drift after a cut** (about 1 in 7). Cause: no appearance
  reference or tag in the next shot. Layer: spec. Repair: the same
  reference and tags in every shot.
- **V16 Words on screen.** Cause: words asked of a film model, or
  subtitles added by the model. Layer: intent. Repair: no words in the
  shot; type is set in the edit; end the prompt "no subtitles".
- **V17 Stray sound.** Cause: audio left on when a bed will be laid, or
  sound not described when it is on. Layer: spec (the sound field).
  Repair: set audio off, or describe what is heard.

## Banned and filler words, with the fault each brings

Use when a prompt is checked before it is sent. Two lists, kept apart by
status. Sources: [prompt method 2](prompt-method-2.md), "What never to
write" (read 2026-12-11), and [film lessons](film-lessons.md) section 3.

**Rule words** (the pack says never write them). The film lint warns on
each; it never refuses.

| Word | Fault it brings | Code | Write instead |
|---|---|---|---|
| "cinematic" | a genre word for a field | V11 | lens, light, one move |
| "cinematic" | a genre word for a field | V11 | lens, light, a move |
| "beautiful" | no part to draw, so soft detail | V12 | a part, a measure |
| "perfect" | no test, nothing to check | V5 | the accept row |
| "realistic" | the model's default, so no change | V12 | a surface or a light |
| "high quality" | a setting, not a word | V12 | the tier in the plan block |
| "8k masterpiece", "stunning" | keyword crowds out facts | V12 | what is seen |

The codes follow the pack's own link between a missing field and its
fault. The word effect is **[to test]** on our samples (prompt method 2,
RP4), so the lint says "warning" and no more. "natural" is on the pack's
filler list but is left out of code: it also names a real light source.

**Seedance wording** (third party, **[to test]**; not in code). Lint
status is the film lessons table, nothing more.

| Word | Fault reported | Code |
|---|---|---|
| "very still", "motionless", "frozen" | a statue | V5 |
| "tripod" (Seedance) | a tripod is drawn | V10 |
| gear named inside a ban line | the gear appears | V10 |
| body words ("breath through nose") | filmed literally | V10 |
| tear words | tears drawn | V10 |
| "dragging", "labored" | a limp | V3 |
| product or film names | copyright filter refusal | V5 |
| round brackets in prose | read as a music mark | V10 |

Test for any row: send the prompt twice on one route, the word in and the
word out, one take each (4db). If the fault stays, the word was not the
cause; trace it with the five questions.

## Reading a new fault on a new kind of piece

Code it by how it looks, then ask the five questions. If the fault is
none of V1 to V17, add a row to the cases file with its layer and the
test that showed it, and a new code here only when three cases share it.

## Choosing

Pick the repair by the code and what the shot can lose:

- V2 clipping and contact (the most common): simplify the contact in
  the beat; a hand that touches a rigid object becomes a hand near it.
- V1 morph or flicker on a moving subject: slow or shorten the move;
  hold the subject with an image reference; cut earlier.
- V3 weightless motion: name the weight and the surface in the beat;
  if it stays rigid, choose a different model for that shot.
- V4 fluids, fire, particles: shorten, or composite a real element
  (compositor pack) rather than regenerate.
- V6 jump, pop-in, black frame: trim the frames and cut on the
  neighbour; check the first and last 10 frames of every clip.
- V7 continuity drift: a frame reference and one shared spec line,
  not a new prompt per clip.
- V9 crowds: fewer people, further away, out of focus; or no crowd.
- Near alternative: re-run the same prompt. Wasted when the code is a
  model limit; the catalogue says which are.

## Decision rule

A model limit changes the shot, not the wording. If the same code
appears in three attempts of one shot, stop spending and change the
shot or the route, then log why.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
