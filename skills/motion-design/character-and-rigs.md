# Two-dimensional character and object animation, and rigs

Verified: 2026-12-14

Read when a mascot, an icon, a hand-drawn object or an explainer
character moves. The principles are in
[principles-as-numbers.md](principles-as-numbers.md); this file
turns them into rigs, poses, loops and file formats. Characters that
show people follow the creative director's brand work and the
uae-market pack on how people are shown; generation of characters is
[media-generation](../media-generation/SKILL.md)'s.

## Decide the scope first

Character animation is the most expensive kind of motion. Ask:

1. Can the idea be told with objects and type? If yes, do that.
2. Is a character needed for more than one piece? If yes, build a rig
   once; if not, animate poses directly (limited animation).
3. Does the budget allow it? State the pose count and seconds before
   starting: a short explainer with a rigged mascot is 12 to 20 poses
   and 20 to 40 seconds of motion. [judgment]

## Limited animation: poses and holds

- Work pose to pose: extremes first, then breakdowns, then
  in-betweens by curve.
- No "on twos": drawn characters show 30 to 60 new frames a second too
  (24 in a cinematic film). A held twos style shows 12 and breaks it.
- Holds: a held pose of 4 to 12 frames keeps a character alive; a
  frozen one over 24 frames reads as a freeze. Keep a small
  secondary movement (blink, breath at 1 per cent scale) on any hold
  over 12 frames.
- Blinks: a closed eye for 3 to 4 frames every 90 to 150 frames.

## A rig

A **rig** is a set of parts with pivots and parents.

1. Parts: separate layers for every element that moves alone (head, jaw,
   eyes, each limb section, hands, hair groups, a prop).
2. **Pivots at joints**: the anchor point of a limb sits at its joint, not
   at the centre of the layer. A wrong pivot makes a part swing off
   its joint (a pop).
3. **Parenting**: forearm to upper arm to shoulder to torso to hip.
   Moving the parent moves its children.
4. **Range limits**: keep rotations believable: neck plus or minus 25
   degrees, elbow 0 to 150, knee 0 to 140. [judgment]
5. **Forward or inverse kinematics**: forward (rotate each joint) is
   simple and enough for short pieces; inverse (place the hand and let the
   arm follow) is for planted feet and hands.
6. **Cutout or deform**: rigid parts rotating on pivots (cutout)
   suit flat brand styles; a mesh that bends suits soft characters
   but needs weights set by script.
7. **Overlap by delay**: child part motion starts 2 to 4 frames after
   its parent and its amplitude is 60 per cent of the parent's.
   [judgment]

## Object motion with numbers

- Fall: distance `d = g t^2 / 2`. A 600 px fall in 18 frames at 30
  fps (0.6 s) gives `g = 2 x 600 / 0.36 = 3333 px/s^2`.
- Bounce: with restitution `e` (0.5 to 0.6 for a ball), each bounce
  rises to `e^2` of the last height and lasts `e` times as long. With
  `e = 0.6`: 36 per cent of the height, 60 per cent of the time.
- Squash on impact for 2 frames (volume constant), then stretch on
  the rise; skip both on a guarded logo or a serious brand.
- Pop-in: scale 0 to 105 to 100 per cent over 9 frames on a spring
  (see [easing-and-springs.md](easing-and-springs.md)).
- A spring or physics sim in code takes only the frame and a seed,
  never a clock ([in-code.md](in-code.md)).

## Lip sync

Mouth shapes (visemes): 6 to 9 for a flat style (closed, open, wide,
round, teeth-on-lip, tongue). Change the shape on the transcript's
phoneme or syllable start, led by 1 to 2 frames; hold each at
least 2 frames. [judgment] Arabic has sounds Latin visemes do not
cover (pharyngeals, emphatics); the mouth set and the sync are
`viewer-or-check`, and the machine Arabic check and the reader panel confirm the
set. The timed transcript is the input (video-editing `inputs.md`, input 1).

## Loops

A loop's last frame leads into its first. Length: a walk 24 to 32 frames
at 30 fps; a breath or idle 60 to 90. Check: the frame difference
between the frame after the last and the first is within the
difference between any two consecutive frames. Never loop an
element so that a flash or a hard jump repeats inside the flashing
limits (video-production `accessibility.md`).

## Formats for delivery of the rig

- **Lottie**: a JSON vector format for layered shape animation, with
  community-run specification and a human guide [S29][S30]. Strong for
  icons and short loops, small files. Players differ in the features they
  support, so test the actual file in the actual player. In a code
  renderer the Lottie component is supported with limits: seeking is by
  frame, and expressions may not render the same every time, which gives
  flicker [S14].
- **Rive**: a runtime format with a state machine and a runtime per
  platform; features vary by runtime and the Canvas renderer lacks
  layer masks and bitmap cache, while the WebGL renderer supports
  every editor feature [S31][S32]. Strong where the character reacts
  to input; for a fixed video use the runtime's frame export or
  rebuild the rig in code.
- **Code rig** (SVG or canvas in a renderer): code moves parts that are
  supplied or generated, it never draws them; the cost is authoring time.
- **Desktop tool project** (After Effects, Apple Motion): the system
  does not use it; the rig is built in code instead, with parts,
  pivots and a pose list
  [S34][S35].

Rule: pick the format by where it will play. A video output
means any of them render to frames; an interactive product means Rive
or Lottie; a hand-off to an artist means the tool's own project.

## Checks

From sampled frames and difference scores:

1. Extremes frames (the pose list): no part detached at a joint.
2. Loop closure as above.
3. Palette from the brand sheet, sampled.
4. Holds: no run of identical frames over 24 outside a planned freeze.
5. Does it feel alive: `viewer-or-check`.

## Failure modes

- A pivot at the layer's centre: the arm swings from its middle.
- Every part stops at once: no overlap.
- A mascot whose style differs between scenes.
- A character walking with feet sliding (planted foot must hold its
  position while the body moves).
- Lottie expressions that flicker in a renderer.

## Read today

The Lottie specification's home page names the format a JSON schema
with layers, shapes and assets and a community governance policy
(lottie.github.io/lottie-spec, read 2026-12-14 [S12519]). It does not
state a size or frame-rate budget, so the pack's weight limits stay
judgment ([reduced motion](reduced-motion-and-lottie-weight.md)).

## Choosing

Pick the character method by scope and delivery. [judgment]

- Limited animation (poses and holds): fits a mascot or an explainer
  of under 60 seconds. It is the cheapest style that still looks
  designed. Does not fit a close-up acting scene.
- A rigged character: fits a figure that appears in six or more shots
  or in a reusable pack. Costs a day to rig. Does not fit a single
  hero shot.
- Frame by frame: fits a mark or an object that must have its own
  hand. Does not fit anything over 10 seconds.
- Lottie: fits web and app delivery of a short loop with
  flat vector shapes. Does not fit textures, blurs or long scenes;
  use video.
- Rive: fits a character that reacts to input (state machine). Does
  not fit a one-way loop.
- Code rig: fits a brand with exact geometry and no tool licence.
  Does not fit hand-drawn expression.
- Lip sync: use mouth shapes only for a speaking character close
  enough to read; otherwise a bob and a hold passes.

Traps: a rig built before the model sheet is approved; a loop whose
first and last frames differ; Lottie with raster images; a mouth
set for English only in an Arabic piece (check the shapes against
Arabic sounds).
