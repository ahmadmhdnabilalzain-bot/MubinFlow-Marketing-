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

## Settings from the vendor reference (Resolve 20, read 2026-12-14)

Source: the DaVinci Resolve 20 Reference Manual, July 2025, chapters
137, 138 and 140 [S13000]. Studio-only items are marked. Numbers below
are the manual's ranges and defaults; the starting values are
[judgment] and are tested on the clip, not copied.

Matte Finesse (it filters the matte, not the picture):

- Pre-Filter: cleans the image before colours are sampled; the manual
  names MPEG blocking as the case. Start low; raise it only when the
  key chatters on compression blocks.
- Clean Black: removes white speckle in the part you omit and shrinks
  the key as it rises. Clean White: removes black holes in the part you
  isolate and grows the key. Use one at a time and watch the matte in
  its high-contrast view.
- Black Clip (default 0, range 0 to 100) lifts grey matte toward black;
  White Clip (default 100, range 0 to 100) pushes grey toward white.
  They harden an edge; a hard edge on skin shows as a halo.
- Blur Radius (default 0, range 0 to 2000) softens the edge; too much
  feathers past the subject and makes a visible halo. In/Out Ratio
  sends the blur inward (negative) or outward (positive); the manual
  also says a raised ratio fills small black holes and a lowered one
  removes white speckle, even with no blur.
- Morph Operation: Shrink, Grow, Opening or Closing, with Morph Radius.
  Closing plugs holes; Opening removes specks. The manual's example is
  Shrink at radius 3.
- Denoise cleans stray qualification and fills holes softly. Shadow,
  Midtone and Highlight adjust key strength by tone. Post-Filter
  restores fine detail at sharp edges or hair.

Rule: change the matte in this order: Pre-Filter, Clean Black or
Clean White, In/Out Ratio, Morph, Blur, and Post-Filter last. Starting
point: Blur Radius under 5 per cent of its range for a face, feather
wide enough that no edge shows at 100 per cent on a phone.

Tracking (Color page, Tracker palette, Window mode) [S13000]:

- The tracker is a 3D cloud tracker. It matches a window's position,
  size, rotation, pitch and yaw to the moving feature; it works on
  circular, linear, polygon, curve and gradient windows.
- Track Forward is Command-T, Track Reverse Option-T, Stop
  Command-Option-T. You may start on any frame of the shot.
- New tracking overwrites the old data on that window. Tracking data is
  separate from the window transform, so you may move or resize the
  window afterwards and it keeps the track as an offset.
- A feature that changes shape confuses the tracker: track a smaller
  window, then resize it.
- Frame mode lets you keyframe the window one frame at a time; Clip
  mode offsets the whole path.
- A track across a dissolve continues for the length of the video
  under it.
- Handles: windows move only on frames with tracking data. If the
  grade goes to an editor with handles, track the whole handle length,
  with "Show Current Clips With Handles" set to the same default
  handle length as the render's "Add X Frame handles" [S13000].
- A feature that leaves the frame: animate Key Output Gain from 1.0 to
  0 so the correction and its window fade out, instead of a window
  sitting in the scene.
- One track can drive several windows on a subject: Copy Track Data
  and Paste Track Data in the Window palette's Option menu.
- The IntelliTrack AI point tracker is Studio only: with a free
  edition, say so and use the cloud tracker or send the shot back.

## Choosing

The question is which tool isolates the thing, from the brief.

- A face or a body part that moves: a polygon or circular window with
  the cloud tracker. Not a key: skin hue spans the wall behind it.
- A garment, a car body, a product of one distinct hue against a
  different background: HSL qualifier first, window second to keep it
  off other objects of the same hue. Not a window alone: a tracked
  window of a moving product slips at edges.
- A sky or a gradient: a linear or gradient window with wide softness,
  because a key cannot follow a smooth gradient without chatter.
- A shot with a person who crosses the area (a hand over the cup): a
  qualifier combined with a tracked window, or the shot goes back.
- Magic Mask when a key cannot isolate the thing and the edition has
  it [S13000]: Person mode for a human, Object mode for a car, a pet or
  food (the manual's own examples). Draw positive and negative strokes
  on a frame where the subject is fully in view; stroke position
  matters more than length. Check the matte on three frames. Not for
  smoke, glass or fine hair: say so.
- No Resolve: do not fake it; send the area as a separate pass (see
  step 4). A global grade that moves skin is not a secondary.

Traps: a key that passes on frame 1 and chatters at frame 90 (check the
last frame and the middle); a tracked window left at full strength
after the subject leaves; a window grade that has no handles tracked
and breaks in the editor's trim.

Reopen if: the engine or edition changes, or the platform recompresses
harder so a thin edge shows blocks.
