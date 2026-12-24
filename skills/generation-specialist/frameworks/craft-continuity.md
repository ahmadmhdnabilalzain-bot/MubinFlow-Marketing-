# Craft: continuity across generated shots

Verified: 2026-12-21

Read when a film of several shots must feel like one place and one
time: a reel, an ad, a walk-through. Cut cues and carry-over elements
are in [cut cues](cut-cues-and-carry-over.md); references that keep a
person or product true are in [reference roles](reference-roles.md).
Numbered lines: [index](craft-camera-colour-index.md).

## Why generated shots drift

Each clip is made on its own, so nothing remembers the last one: the
cup changes colour, the shirt gains a pocket, the light turns [judgment].
Continuity is therefore planned before the first call, not fixed after.

## Rules of the lines (ids CAM-CT)

- CAM-CT-1. Keep a continuity sheet: for each recurring subject, three
  or four visible facts in one fixed label and one fixed wording
  (reused word for word in every prompt).
- CAM-CT-2. Keep screen direction. If a person walks left to right in
  shot 1, they walk left to right in shot 2 unless a cutaway turns
  them. Moving the camera across the axis between two subjects flips
  who is on the left, and the viewer feels lost [S40214].
- CAM-CT-3. Cut on action: end a shot while the movement is still
  going and start the next inside the same movement, so the cut hides
  small differences [S40215].
- CAM-CT-4. Match on subject or shape: a round lid in shot 1, a round
  sun or clock in shot 2, to carry the eye across a cut [S40220].
- CAM-CT-5. Keep eyelines: where a person looks in one shot is where
  the next shot's subject sits (a person looking right is answered
  by a subject on the right of the frame, facing left).
- CAM-CT-6. Keep light and time of day: one scene, one light story.
  A new place may change the light, a new angle may not.
- CAM-CT-7. Keep props and wardrobe: the cup in the left hand stays
  in the left hand; the lanyard stays on or off.
- CAM-CT-8. Keep size changes meaningful: change shot size by about a
  step or more between shots (wide to medium, medium to close); a
  near-identical size makes a jump [judgment].
- CAM-CT-9. Do not stack faces: if one hero face appears, use one
  reference picture for every shot and say the same label each time.

## Tools in our flow

- Last frame to first frame: Happy Wan can start a shot from the
  last frame of the one before ([recipe](recipe-happy-wan.md)); use it
  only to carry one unbroken movement on, at most two joins in a row;
  who a person is comes from the original reference pack [S31].
- Reference pictures: both film models take references by role; the
  person or product reference is attached to every shot that shows
  them ([reference roles](reference-roles.md)) [S31].
- Muse Video 2.0's image to video takes a start picture and no end
  frame; in reference to video a still can be named as the opening
  keyframe. Carry continuity by reference and identical wording, and
  plan the cut on a different size [S31].
- Nano Banana 3: make all key stills from one subject description in
  one session, with the same references, then use them as first
  frames [S31].

## Prompt patterns per model

Muse Video 2.0: repeat the sheet label and facts in every prompt:
"Layla, a woman in her thirties in a navy long-sleeved dress and cream scarf,
..." (dress per [Emirates dress](emirates-dress-settings.md)). Never change one
detail "for variety".

Happy Wan: in the world block, write the sheet once and the carried
elements once ("Warm light from the window carries across cuts");
per shot write the head (what is in frame first) and the tail (what
is still moving) so the next shot can start inside it.

Nano Banana 3: "Same woman, same dress, same room, now from a
low angle" with the first still attached as a reference, the same
seed where the field allows [S31].

## Checks a reviewer can apply

1. Put the shots side by side: is each recurring subject the same in
   shape, colour and dress?
2. Does anyone cross the frame the other way between two shots?
3. Do eyelines meet across the cut?
4. Does the light hold from shot to shot?
5. Does each cut land during a movement, or at a hold that was
   planned?
6. Are two neighbouring shots of nearly the same size?

## Failures and fixes

- A person is a different person in shot 3: the reference was not
  attached, or the label changed. Re-run with the same reference.
- The cup changes colour: the sheet fact was dropped. Repeat the fact.
- A walker reverses direction: a prompt said "walks toward" without a
  side. Write "walks from left to right".
- A cut jumps: the sizes match. Re-plan one shot a step wider or
  closer, or insert a cutaway.
- The light jumps between clips: the light phrase differed. Reuse the
  words, or grade the clips into one look ([colour and looks](
  craft-colour-and-looks.md)).

## UAE example (fictional client)

Rimal Roastery, a 20-second reel: one barista (sheet label "Omar",
dark apron, grey cap), screen direction left to right for the pour,
the cup in his right hand; cut on the lift of the cup; the last shot
returns to the same wide at the same hour.

## Choosing

A story with a person: the sheet, one reference, cut on action. A
product montage: match on shape and keep the light constant. Near
alternative: regenerate until it "looks right". Right for nothing; it
burns attempts and each clip drifts a different way.

Sources: S40214 180-degree rule; S40215 cutting on action; S40220
match cut; S31 model fields. Guidance for craft, not a guarantee of a
model's output.
