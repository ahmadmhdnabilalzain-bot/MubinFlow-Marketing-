# Playbook: brief the desk (roto, clean-up, relight)

Verified: 2026-12-10

## Trigger

A shot needs hand work the bench refuses or cannot finish: a roto matte
on hair, hands, glass or motion blur; a moving removal; a relight. The
shot is marked `held for machine check`. This playbook writes the brief that
person (a desk compositor, in house or freelance, found by the Creative
Director) works from. You cannot do the desk work and say so in the pass.

Nothing else in the film waits for the desk: the pass row stays `held
for machine check` and the rest ships.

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
hair and hands against a busy plate; add 1 hour for a UAE white-cloth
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
the grade for that shot); UAE noon needs a hard key with a short
shadow, an iftar scene a low warm lamp.

Accept test: lit-to-shadow luminance ratio before and after, highlight
and shadow colour against the plate's, shadow falls away from the key
(see [light framework](../frameworks/light-shadow-reflection.md));
neighbours match at the cut; skin tone moves by less than a delta E
2000 of 3 from the reference [judgment].

Hours [judgment]: painted edge light on a cut-out 1 to 2; relight of a
moving person 4 to 8, or a new shot.

## Estimating a list of shots

Use this when a brief hands you several shots and asks for hours or a
quote. The hours below are your internal measure and never the price.

1. **Tier by what the work demands, not by the label the brief
   gave.** Easy: a still patch, a static graphic. Medium: a moving
   removal, a roto of a clean subject. Hard: the thing moves in a
   way the patch must follow (rotates, reflects, crosses a hand or
   face), hair, glass, occlusion. A removal of something that
   rotates or reflects is hard even if the brief says easy. Say
   which fact moved the tier. [judgment]
2. **Hours per 5 s from the tables above**, scaled by duration
   (seconds / 5) and rounded up to a whole hour. A hard removal is
   priced from the 4 to 8 row. [judgment]
3. **List exclusions and assumptions:** what is not in the hours
   (grade, new takes, clean plates not supplied), the frame size, the
   frame rate.
4. **Give a range, not a point:** the sum of the low ends to the sum
   of the high ends.
5. **Review rounds.** One free revision on clear, workable feedback
   within the signed brief (4ea; the wording is in the account
   manager's [standalone orders](
   ../../account-manager/playbooks/standalone-service-orders.md)). A
   later round, a new direction, or feedback that is really rework
   is a change order, priced from the cost sheet x 5 (4ch), paid
   first, raised with the account manager with the reason. Never
   price a round as a percentage of the hours: hours are your
   internal measure, never the price (4ch).

Worked case (invented): six shots. A 5 s still patch (1 to 2 h); a
5 s moving cable removal (2 to 6 h); an 8 s removal of a crew
reflection from a glass shopfront, labelled "easy" by the brief: it
reflects, so hard, 4 to 8 per 5 s x 8 / 5 = 6.4 to 12.8, so 7 to 13
h; a 5 s clean roto (2 to 4 h); a 10 s hair roto on a busy plate (4
to 8 x 2 = 8 to 16 h); a 5 s still patch (1 to 2 h). Total 21 to 43
h, assumptions listed. The client asks for a third round after one
free revision: the free one is spent, so rounds two and three are
change orders at the cost sheet x 5, paid first, through the account
manager.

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

## Choosing

Pick the brief by the task that goes out:

- One shot, one task, a desk that knows the tool: the field list
  alone. Short briefs get read.
- Hair, hands, glass or motion blur: the roto section, with the
  worst frame named. A brief that names only the easy frame gets the
  easy frame back.
- Moving removal or paint: the clean-up section with the clean-plate
  source stated.
- Relight: the relight section with the depth or normals source.
- A list of shots: estimate each one with the table, then brief in
  the order of the hardest first.
- Near alternative: do the work here. Right when the edit bench can
  do it at draft quality and nothing is delivered from the draft.

## Traps

- A brief with no gate; the desk cannot know when to stop.
- Quoting a number of shots without the hardest one costed.
- Handing over originals without keeping a copy beside the result.

## Decision rule

If the brief cannot say what the worst frame is and what passes it,
it is not ready to send. Fix the brief before you pay for a desk.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nuke 17.1: SplatRender can relight Gaussian Splats with Direct, Point and
  Spot lights, with shadow Strength, Softness, Resolution, Bias, Depth
  Quality, Depth Range and Cutoff; the release index runs 14.0 to 17.1
  [S16450].
- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
