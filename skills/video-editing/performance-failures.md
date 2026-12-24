# Performance failure signs: the review checks for generated people

Verified: 2026-12-21

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

The maker of a shot and the reviewer of a clip read this same file
(LEDGER 4vc). Each sign names what is seen, the frame check that shows
it, and the one change to try. A sampled still can show some signs; the
rest need the viewer's report or a measured check, written
`viewer-or-check`. Never write a sign as clear without a frame or a
report; write `not checked: <missing input>`.

## Faces

- Dead eyes: no target, no blink for 5 s or more, flat gaze. Check: 4 frames
  across 5 s; same lids, same pupil. Fix: name target and blink.
- Doll stare: locked on the lens, never blinks. Check: frames at 1 s steps. Fix:
  "never at the camera".
- Preset mask: whole face changes in the same 2 frames. Check: 4 frames over 0.5
  s. Fix: stagger: eyes, mouth, breath.
- Rubber mouth: mouth shape stretches or flaps without words. Check: 3 frames in
  a pause. Fix: lips pressed first, shorter apex.
- Plastic smile: smile at the mouth only, symmetric, instant. Check: frame at
  onset. Fix: eyes smile first, one corner leads.
- Overacting: step 4 or 5 where the brief asked 2. Check: compare to ladder.
  Fix: lower one step, delay the body.
- Face drift: face, age or hair differs after a cut. Check: first and last frame
  of each shot. Fix: repeat the face line, hold a reference.
- Eye mismatch: eyes point two ways or change colour. Check: close frame. Fix:
  lock the gaze target.
- Frozen peak: the same face for 2 s or more. Check: 3 frames 1 s apart. Fix:
  add breath and a small fall.

## Bodies and hands

- Extra fingers: six fingers, fused or melting fingers. Check: crop a still of
  the hand. Fix: one grip, shorter hand shot.
- Rubber limbs: a limb bends where no joint is, grows or shrinks. Check: 3
  frames across a move. Fix: name the beats, wider frame.
- Floating feet: no shadow, no contact, a jump that hangs. Check: frame at the
  landing. Fix: name the surface and the landing.
- Foot slide: a planted foot moves along the ground. Check: 2 frames, planted
  foot. Fix: say each step, slow the pace.
- Weightless: a heavy thing lifts like a light one. Check: beats missing the
  lean. Fix: say the weight and the lean.
- Thrown, not made: the move starts at full speed. Check: first 0.4 s. Fix: add
  anticipation.
- No follow-through: arm, cloth, hair stop dead. Check: 2 frames after contact.
  Fix: name what keeps moving.
- Teleport: a position jumps between frames. Check: frame pair 1 frame apart.
  Fix: one move per shot.
- Same-time chorus: a crowd or pair reacts on one frame. Check: frame at the
  cue. Fix: stagger by 0.3 s.
- Merged people: two bodies share a limb. Check: frame at the closest point.
  Fix: place each person.
- Impact shown: a hit landing on a person. Check: any frame. Fix: change the
  brief: refuse.

## Props, cloth and world

- Label warp: text or logo bends or changes. Check: crop of the label. Fix: cut
  to a still product.
- Product morph: shape or colour changes in motion. Check: first, middle, last
  frame. Fix: a start frame, shorter shot.
- Cloth ignores the body: a sleeve or hem does not respond. Check: frame mid-
  move. Fix: name what moves.
- Particles flicker: liquid, dust, smoke flash. Check: 3 frames in a row. Fix:
  fewer particles, shorter shot.
- Wrong gaze at the product: looks at nothing near it. Check: frame at the look.
  Fix: name the target.

## Cultural and policy checks (UAE)

- Dress, head covering and distance match the client's reference and
  the pack's norms (`uae-market`); no one is undressed by the model.
- No generated person wears Emirati national dress or is presented as
  Emirati.
- No blood, wound, weapon aimed at a person, or an impact on a person.
- A person shown is real or a generated adult; the release or the
  generated-footage rule of the pack applies (never a likeness of a
  real person without the release).

## How to score

A clip with any sign in Faces or Bodies at the first column is a fail
for a client's hero shot; fix and retake once (the attempt budget rules
in media-generation). Two or more signs in Props and world are a fail
for a product shot. A sign that the stills cannot show and no report
confirms is `not checked`, never `pass`.
