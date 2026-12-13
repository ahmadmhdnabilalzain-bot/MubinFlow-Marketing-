# Playbook: secondary grading (windows, keys, tracking)

Read when one thing in a shot needs its own colour: a face, a sky, a
garment, a product. Which engine you hold decides the method.

## Trigger

A shot where the whole-frame grade fixes one thing and breaks another
(a window clips while the face is right; a cup is orange).

## Inputs

The shot and its measures, the area, the engine and edition, the
person's shade band (skin-tone-range) or the product reference.

## What the default engine cannot do

`film_finish` on its Blender engine refuses a grade inside a mask
(`local`) and skin protection in a look; they are refused by name
(blender/engine-support.md). Do not list `protectSkin` or a local
grade as something you can apply. Say so in the pass, once.

## Steps

1. Try the whole-clip grade first: serve the main subject (the face
   or the product) and accept the rest. Done when the subject is in
   its band or inside the product tolerance.
2. If another area still fails (clipped window, grey sky): decide if
   it matters. A flat clipped window that is a light source may
   stay (match-shots). Done when the area is accepted with a reason
   or sent on.
3. If it matters and Resolve is passed: build a node after the
   primaries with a soft window (feather wide enough that the edge
   cannot be seen at 100 per cent) or a hue-chroma key; track it;
   move only the quantity that failed (luma of sky, hue of cup).
   Face windows move at most 6 points of luma; cloth 5 to 10 per cent
   [judgment] (skin-and-dress).
4. If Resolve is not passed: send the area as a separate pass to the
   person who holds it, with the shot, the mask description, the
   quantity and the numbers; or retake or regenerate the shot.
   Never fake a local grade with a global one that moves skin.
5. Prove no flicker: ten seconds at 100 per cent, key edge steady,
   luma of the keyed area within 1.5 per cent frame to frame
   (measures-and-tolerances). Done when the loop is clean.
6. Record in `perShot`: area, method, engine, numbers, result.

## Decision points

- Key chatters on compression noise: soften and narrow the range;
  if it still chatters, the shot is the problem.
- A face and a brown wall share a hue: use a window, not a key.
- Tracking drifts on a fast move: split the shot into two windows.

## Quality gate

Each secondary has a reason, a method the engine can do, numbers and
a clean loop; or it is on the list sent back, with the agent.

## Output

`perShot` rows with the secondary lines; the refusals list.

## Failure modes

- A window edge visible on a phone at full brightness.
- Skin lifted by a key that also caught a wall.
- A secondary that fixes one frame and fails the next.

## Effort

15 to 30 minutes per tracked secondary [judgment].

## Worked example (fixture)

Daleel Home Care living room shot, window clipped at 96 (2.4 per cent)
and a face in band. Default engine: whole-clip grade for the face; the
window is a light source and stays. Resolve passed: a soft window with
the highlight pulled 2 points; loop clean.
