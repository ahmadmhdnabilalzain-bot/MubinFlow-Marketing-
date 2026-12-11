# Playbook: brief the desk (roto, clean-up, relight)

Verified: 2026-12-10

## Trigger

A shot needs hand work the bench refuses or cannot finish: a roto matte
on hair, hands, glass or motion blur; a moving removal; a relight. The
shot is marked `held for machine check`. This playbook writes the brief that
person (a desk compositor, in house or freelance, found by the Creative
Director) works from. You cannot do the desk work and say so in the pass.

## Order of work

1. Confirm the rung first ([when not to composite](when-not-to-composite.md)):
   a crop, a hold or another take is cheaper than a desk hour.
2. Choose the tool for the person ([hand off to Nuke and After Effects](
   hand-off-to-nuke-and-after-effects.md)); the person may use another.
3. Write one brief per task, below. One brief, one task, one shot range.
4. Put hours and the accept test in the pass row; the Creative Director
   decides on cost before anything is booked. Booking and paying a
   person is the Director's and the client's call, never yours.
5. When work returns, run [accept returned work](accept-returned-work.md).

## The brief, every task (copy these fields)

- Shot id, frame range (in frames at the delivery rate), size, frame
  rate, colour space and range of the plate, file path or reference.
- Task in one sentence and the rung it sits on.
- Inputs supplied: plate, supplied photographs by id (source of truth),
  artwork, the pass row, neighbour shots for light.
- Output wanted: file type, alpha straight or premultiplied, bit depth,
  naming (`<client>_<shot>_<task>_v<nn>.<frame>`), colour space named.
- Do not: change the cut, the grade, the product's shape, label, colour
  or size; remove a mark that tells the truth; touch national marks,
  dress or covering; strip metadata or a manifest.
- Accept test (numbers below) and the hardest frames to check first.
- Hours expected, deadline, who to ask (the Creative Director).
- Arabic or bilingual frame: say where Arabic reads from; live text only.

## Roto (hair, hands, glass, motion blur)

What the desk person does: draws animated shapes in a vector tool (Nuke
Roto or RotoPaint [S36], Mocha layers [S34], After Effects masks or its
AI matte tools [S37], Fusion masks [S26]), with edge softness set per
region and motion blur on, then refines the edge.

Brief adds: split the subject into parts (body, hair band, hands, props)
so each can be fixed alone; the hair band stays wide (a clean matte on
hair makes a helmet, [matte quality](../frameworks/matte-quality.md));
motion blur edge softness follows the shutter; glass and liquid are not
keyed: ask for a plate made for them or a shape hold-out with the
plate's refraction left in.

Accept test: the [matte numbers](../frameworks/matte-quality.md) on black,
grey, white and the real plate, at frames first, middle, last and the
hardest; area change under 2 per cent frame to frame; no edge toggling
rise; at phone size and normal speed no shimmer.

Hours [judgment]: 2 to 4 per 5 s shot for a clean subject; 4 to 8 with
hair and hands against a busy plate; add 1 hour for a Gulf white-cloth
or black-abaya edge against a dark or bright plate.

Worked brief (fixture), a barista's hair and hands, steam rising, a
busy shelf behind, 5 s, Rimal Roastery:

- Tool: Nuke Roto or After Effects Roto Brush, then refined by hand;
  Mocha for the shelf edge if it moves. Name the tool in the brief.
- Parts: body, hair band (wide), hands, cup. Steam is not keyed: a
  separate soft hold-out with a wide, soft edge band, plate left in.
- Hardest frames named (for example 48, 69, 90), checked first.
- Accept test on black, grey, white and the real plate; the same
  frames sent as before and after.
- Hours: 4 to 8 (hair and hands on a busy plate); the Creative
  Director approves the hours before work starts.

## Clean-up (moving removal, paint)

What the desk person does: tracks the plate, builds a clean plate from
other frames or paints one still, applies it under the track, regrains
([S34] removal module; After Effects content-aware fill [S38]; Nuke
RotoPaint clone and reveal [S36]).

Brief adds: what is removed and why (one line); the truth check done
already; where the object crosses a face, hand or product (those frames
listed); the shadow and the reflection of the object are removed too;
the plate's grain and softness are the patch's.

Accept test: the [clean-up playbook](clean-up-and-remove.md) gate: patch
invisible at 100 per cent in a frame step; frame-to-frame difference of
the patch within 1 point of its neighbour; no repeated tile; no lighter
shadow left; grain within 20 per cent of the plate.

Hours [judgment]: still-plate patch 1 to 2 hours with grain, the 100
per cent check and a preview encode (the patch alone is 20 to 40
minutes); moving plate 2 to 6 hours per 5 s; over 10 per cent of
the frame: change the shot.

## Relight

What the desk person does: changes direction, hardness or colour of
light on an element using normals, position or bounce passes where a 3D
or generated pass exists, or painted light matched to the plate. A grade
is not a relight ([relight a shot](relight-a-shot.md)).

Brief adds: one sentence of what is wrong in light terms; the key side,
hardness and colour wanted, taken from the plate or neighbour shot;
skin: tone stays true, the Colourist owns the grade (ask for a hold on
the grade for that shot); Gulf noon needs a hard key with a short
shadow, an iftar scene a low warm lamp.

Accept test: lit-to-shadow luminance ratio before and after, highlight
and shadow colour against the plate's, shadow falls away from the key
(see [light framework](../frameworks/light-shadow-reflection.md));
neighbours match at the cut; skin tone moves by less than a delta E
2000 of 3 from the reference [judgment].

Hours [judgment]: painted edge light on a cut-out 1 to 2; relight of a
moving person 4 to 8, or a new shot.

## Worked example (Rimal Roastery)

S2 shows a generated cafe counter; the bag cut-out is placed, but the
fibres at the fold and a barista's hand crossing the bag in frames 48 to
72 are held. Brief: roto of the hand, frames 48 to 72, 1080 x 1920, 30
fps, straight alpha, 16-bit PNG, Rec. 709 named; hair band not present;
accept: halo under 6 levels on black and plate, area change under 2 per
cent; 2 hours. The pass row says `held for machine check`, hours 2, and the
bench holds the rest.

## Failure modes

- A brief with no accept test: the work comes back and cannot be judged.
- Promising the Director a date the person has not given.
- Briefing a roto on a shot a crop would fix.
