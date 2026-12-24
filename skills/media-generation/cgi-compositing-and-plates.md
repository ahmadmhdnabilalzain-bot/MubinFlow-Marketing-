# Compositing, clean plates, set extension and tracking for generated work

Verified: 2026-12-21

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read when two or more pictures must become one believable shot: a
product over a made background, a smoke plate over a scene, an empty
plot drawn into a skyline, a room made larger, an object taken out.
Rules carry ids (C1, C2 ...). The maths of alpha, blend modes, keying
and tracking already exist in the motion-design pack; this file is
the generation-side craft and points there.
Read there first: compositing-basics.md, keying-and-roto.md,
tracking-and-repair.md, transparency-and-delivery.md.

## The order of layers

1. **C1.** Back to front: background plate, mid elements (haze,
   distant things), the subject, contact shadow and reflection, the
   front elements (particles, steam), then light effects (glow, flare),
   then grain, then the title layer last. Never title under grain.
2. **C2.** Each layer carries its own alpha (straight or premultiplied,
   stated; compositing-basics.md). A fringe means the mode was mixed.
3. **C3.** Work at the delivery size and the delivery frame rate. A
   plate made at a different ratio is cropped or extended once, not
   scaled twice.

## Matching the pieces: the six matches

A composite is accepted when the pieces agree on all six [S18104].

4. **C4. Black and white points.** The darkest area of the element is
   no darker than the plate's darkest, and the brightest no brighter
   than the plate's brightest, unless a light source. Lifted blacks in
   one layer give a flat look; crushed ones give a cut-out look.
5. **C5. Colour temperature.** Warm window light on the plate means
   warm light on the element. A cold element on a warm plate shows its
   edge in one frame.
6. **C6. Light direction and hardness.** Same side, same softness. A
   hard shadow beside a soft plate is the commonest giveaway.
7. **C7. Edge and wrap.** The edge of a cut-out takes a thin line of
   the background's colour and light (light wrap) so it sits in the
   air, not on top of it.
8. **C8. Grain and softness.** Add the plate's noise to every added
   element, and soften an element that is sharper than the plate.
9. **C9. Blur and focus.** An element at the plate's focus distance is
   as sharp as the plate; nearer or farther is as soft as things at
   that distance.

## Shadows, reflections, contact

10. **C10.** Every element standing on a surface needs a contact shadow
    right at its base, plus a wider soft shadow whose direction matches
    the plate's light (C6).
11. **C11.** Reflective floors: a mirrored, dimmer, slightly blurred copy
    below the subject, fading with distance from the contact point.
12. **C12.** An added shadow is no darker than the plate's own
    shadows. It takes the plate's shadow colour (often a cool dark,
    not pure black).
13. **C13.** A depth-based re-light (the studio's depth-relight layer
    for web and motion pieces) adds a believable light sweep over a flat
    picture. For a film model's output, ask for the sweep in words.

## Clean plates

A clean plate is the scene with the thing or person taken out or not
yet in. It is what you reveal, fill, or composite onto.

14. **C14.** When to make one: to take out an object or person, to
    place the product on an empty surface, to reveal something, or to
    cover a join.
15. **C15.** Make it from the same still: ask Nano Banana 3 to edit the
    client's picture, naming exactly what to remove and what to keep.
    Do not regenerate the whole room.
16. **C16.** Prompt pattern for the clean plate:

> Edit this photograph. Remove [object] and fill the space so the
> [surface] continues naturally with the same [material, pattern,
> light]. Keep everything else exactly the same: the same camera
> position, the same light, the same objects and the same colours.
> Do not add anything. No text.

17. **C17.** Check the plate before building on it: shadows of the
    removed thing are gone, the surface pattern continues, nothing new
    is added, and the framing is the same (compare with the source:
    outline difference outside the edited area is near zero).
18. **C18.** For a reveal (an empty table, then the dish), the two
    stills share the camera and light; the film model dissolves or
    the edit cross-fades them. A hidden-object reveal needs the
    occluded part to be correct, which a film model may invent:
    plan a cut instead.
19. **C19.** Video clean plates (an object removed from moving footage)
    are not a step we have. Remove it from one still and animate the
    still (M2), or choose another shot (see the gaps).

## Set extension

Extension makes the frame larger than what was shot or generated:
more sky above a building, more room at the sides, a taller ratio.

20. **C20.** Two uses: change ratio (a wide shot made tall for a story)
    and add world (an empty plot becomes a skyline).
21. **C21.** Make it as a still with Nano Banana 3 (outpaint): give
    the source, say which sides to extend and by how much, and what
    the new area holds.
22. **C22.** Prompt pattern:

> Extend this picture to the [top / left and right] by about [amount].
> Continue the [sky, wall, floor] with the same light, colour and
> perspective. The original area must stay unchanged. No new text,
> logos or people.

23. **C23.** Perspective continues: lines that converge in the source
    keep converging in the extension; the horizon stays on one level.
24. **C24.** Keep the original pixels. The extended area is joined
    with a soft blend; the join is checked at full size for a seam.
25. **C25.** Then move: a slow push-in or lateral slide over the
    extended still gives a camera move that the real photograph could
    not (M1).
26. **C26.** An impression of an unbuilt place (a tower, a villa, a
    development) is labelled as an impression where it shows (M14).
    The client's own architectural renders are the first source.

## Tracking and match moving, for what we can do

Match moving follows the real camera's move so an added element moves
with it [S18102]: first features are tracked through the frames, then
the camera's path is solved from them.

27. **C27.** A **locked camera** plate needs no tracking: the added
    element sits still, and moves only by its own action. Prefer a
    locked or near-locked plate whenever an element is added.
28. **C28.** For a plate with a small move, our point and planar tracker
    (the video-tools track step) follows corner features and gives a
    pin: a small file an overlay reads. A lost track carries no
    position; the shot is then re-planned.
29. **C29.** The tracker follows one plane (a screen, a sign, a table
    top). A full 3D camera solve (an element anchored in free space) is
    a gap: avoid shots that need it.
30. **C30.** Rules for a plate that will carry a track: strong, sharp
    texture on the plane; no motion blur on the tracked points; no
    reflections moving across it; no fast whip. Ask the film model for
    a slow, steady move (video-from-image.md).
31. **C31.** Parallax from depth (depth-relight) gives a small
    camera move on a still without a camera solve: good for 1 to 3
    seconds, with a limit of a few percent.

## Keying, mattes and edges for generated plates

32. **C32.** A cut-out from a generated picture is cleaner when the
    generation was asked for a plain contrasting ground (a flat grey
    or a flat green). Ask for it when the shot will be composited.
33. **C33.** Spill: a colour ground leaves its colour on edges and
    on shiny areas. Remove spill before the composite
    (keying-and-roto.md).
34. **C34.** Hair and fine edges: a pale shape on a dark ground, or the
    reverse, is more forgiving than a mid-tone one. Soft edge, not a
    hard line.

## Handing a composite to the finish step

35. **C35.** Output: layers stated in a list in order, each with file,
    blend mode, opacity, start and end, and its alpha mode, so the edit
    step or the studio can carry out the plan (compositing-basics.md,
    layer-stack).
36. **C36.** Colour finish is last (video-editing: colour-grading.md):
    the grade goes over the whole composite, not under each element.
37. **C37.** The title and captions are laid on by the studio's own
    title steps from the client's files; no words are in any
    generated layer (never-in-a-request.md).

## Common faults and the fix

- **Sticker look**. What a reviewer sees: Sharp edge, no shadow; Fix: Contact
  shadow, light wrap, grain (C7, C8, C10).
- **Colour mismatch**. What a reviewer sees: Element hue differs; Fix: Match
  colour temperature (C5).
- **Floating subject**. What a reviewer sees: No contact shadow; Fix: C10,
  C11.
- **Dark fringe**. What a reviewer sees: Dark outline on light ground; Fix:
  Alpha mode wrong (C2).
- **Clean plate changed room**. What a reviewer sees: Furniture differs; Fix:
  Edit only the named area; check (C15, C17).
- **Seam in extension**. What a reviewer sees: Visible line at the join; Fix:
  Soft blend, redo extension (C24).
- **Skewed perspective**. What a reviewer sees: Lines no longer converge; Fix:
  Redo with perspective note (C23).
- **Element slides**. What a reviewer sees: Moves differently from plate; Fix:
  Lock the plate or pin (C27, C28).
- **Grain mismatch**. What a reviewer sees: Clean element on noisy plate; Fix:
  Add noise to element (C8).

## Checks a reviewer applies

- **C38.** First frame of each layer is described in the plan with its
  light, blend and alpha mode (the plan text).
- **C39.** In the sampled frames the element shows a contact shadow
  and the plate's light colour (frames, the viewer's report).
- **C40.** Outside the edited area the clean plate matches the source
  (frame difference outside the mask).
- **C41.** The join of an extension shows no seam at 100 percent size
  (full-size frame).
- **C42.** The added element's movement is steady against the plate:
  no sliding where the plate is locked (motion checks).

## Sources

Digital compositing overview [S18104]; match moving overview
[S18102]. Lines in sources.md.
