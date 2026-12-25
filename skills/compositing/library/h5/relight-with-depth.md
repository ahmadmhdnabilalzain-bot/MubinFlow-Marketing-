# Relight with depth, light wrap, spill from the scene

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

When you need X, read from the line of Y:
- Change the light on a shot after it was filmed: "Relight".
- A depth map from one picture: "Depth".
- A cut-out that glows or sits apart from its plate: "Light wrap".
- Which route for which brief: "Choosing".

## When to use

Use for a 2.5D change of light: a shot lit from the wrong side, a
product that needs a warmer edge, a subject cut out and placed in a
new scene. Light direction and softness rules are in
`frameworks/light-shadow-reflection.md`; the basic playbook is
`playbooks/relight-a-shot.md`. This file adds the depth and normal
method and its limits.

## Depth

- A model gives relative depth from a single frame: Depth Anything V2
  comes in Small, Base and Large; Small is Apache 2.0, Base and Large
  are CC-BY-NC-4.0 [S7202]. A larger model is steadier from frame to
  frame [S7202]. Relative depth has no unit: it orders surfaces, it
  does not measure metres.
- Rule: use depth for ordering, masks and blur strength; use a real
  solve or a measured set for anything that must be a size.
- Start: the Small model for a test; for a paid job, the licence
  decides (`ai-matting.md`, "Licences"), or use a depth pass from a 3D
  render, which is exact and has no licence question.
- Depart when: glass, mirrors and fine hair: depth models guess here.
  Mask those by hand.
- Trap: edge bleed. Depth at an object edge is soft and blends the
  subject with the wall behind it. Dilate the depth of the subject,
  or use the matte to hold it.

## Normals from depth

- Rule: a normal is the cross of the depth gradients (-dz/dx,
  -dz/dy, 1), normalised; smooth the depth before the gradient.
- Ran here: a sphere with 0.5 px of noise in the depth gave a median
  normal error of 8.7 degrees; with a gaussian of 3 px it fell to 0.7
  degrees. With 2 px of noise: 31.5 degrees raw and 2.0 smoothed.
  Never light from raw depth normals.
- Start: gaussian 2 to 4 px on a 1080 line frame, scale with size.
- Depart when: you need fine detail (skin pores, fabric weave). Use
  the plate's own texture for detail and the normals only for form.
- Trap: a lit result flips where the depth model flattens a round
  object. Check a sphere or a face first.
- Relight: result = plate x (1 - k) + plate x max(n . L, 0) x light
  colour x k, then keep the original's shadows. A key at k of 0.3 to
  0.6 is believable; at 1.0 the look is a render [judgment].
- Ran here: the numpy normal map and dot product above; no render
  engine was needed.

## Light wrap

Light wrap lets the background's light bleed round the subject's edge
the way a real bright background does through a lens [judgment].

- Rule: take the new background, blur it, multiply by the inside of
  the subject's alpha near the edge, add the result under a screen or
  add blend. Never wrap by blurring the subject.
- Start: blur sigma of 8 px on a 1080 frame, strength 0.2 to 0.4.
- Ran here: a wrap with sigma 3, 8 and 20 px reached 7, 19 and 47 px
  into the subject. A wrap above 20 px reads as a glow and makes the
  subject look transparent.
- Depart when: the background is dark or the subject is back-lit by
  the sun. Then no wrap, and a rim light of the right colour is what
  sells it.
- Trap: wrapping the whole subject, not the edge. Mask by an eroded
  matte so that only the first few pixels take it.
- Spill from the scene: a coloured wall or floor throws colour onto
  the subject. Add a low blur of that wall's colour as a soft light
  on the near side of the subject, 5 to 10% [judgment].

## Choosing

- Fits a product or a person cut out and put into a new plate: light
  wrap, spill and a rim. Not a full relight.
- Fits a locked shot lit from the wrong side: depth normals and a
  soft key. Not for a moving camera; the depth flickers.
- Fits a 3D render: use its normal and depth passes
  (`playbooks/turntable-and-3d-jobs.md`). Not a model.
- Does not fit: a hard sun with long shadows that must change
  direction. Reshoot or re-light in 3D.
- Needs the owner: any paid relight service or plug-in.
- The formulas are ideas; the starting values are not standards.
