# Elements: volumetrics, particles, smoke, crowds

Verified: 2026-12-14

When you need X, read from the line of Y:
- Light shafts, haze in a room, steam: "Volumetrics".
- Dust, sparks, embers, petals, rain: "Particles".
- A shot of smoke, fire or water not filmed: "Elements".
- More people in a place: "Crowds".
- Which route for which brief: "Choosing".

## When to use

Use after the hit frame is chosen (`playbooks/action-effects-and-the-
hit-frame.md`). Every element not shot for the job goes in
`frameworks/licensed-element-log.md`. A fire or crowd that suggests
an event that did not happen needs a label (`frameworks/product-truth-
and-honest-edits.md`).

## Volumetrics, god rays, haze

- Rule: light shafts start at the light and fade with distance; they
  are brightest where the beam crosses dust and dark where it does
  not. A flat additive glow is not a shaft.
- Start: a radial blur of the bright source from its screen position
  with a decay, masked by the scene's depth so that near objects cut
  the shafts. Strength 10 to 30% of the plate's highlight [judgment].
- Depart when: the camera moves through the beam: render a volume in
  3D (Blender volume scatter) and composite the pass.
- Trap: shafts that ignore objects. Add shadows in the beam from the
  plate's occluders.
- Haze in a room: a low-contrast layer lifting the black by 3 to 8%
  and tinted to the key light [judgment].

## Particles and ambient elements

- Rule: particles live at several depths. Near ones are large, soft
  and fast; far ones are small and slow. One layer of one size is flat.
- Start: 3 layers (near, middle, far), sizes in a ratio of about
  4 to 2 to 1, defocus by distance (`camera-match.md`), motion blur
  from the shutter, lit by the plate's light, not self-lit.
- Dust in a sun beam: a slow drift, most visible in the shaft.
- Sparks: bright for 4 to 8 frames, a hot white fading to orange
  [judgment]; keep the exposure clip of the plate in mind.
- Depart when: a particle must touch a surface (rain on a bonnet).
  Use a filmed element or a 3D sim.
- Trap: loops visible on a long shot. A loop of 2 s on a 12 s shot
  repeats; offset each layer by a different amount.

## Elements (smoke, fire, water, dust)

- Sources, in order: filmed for the job; licensed library element; a
  free CC0 element (check each page); a simulation in Blender.
  Sourcing and log: `frameworks/licensed-element-log.md`.
- Rule: an element is matched to the plate by black level, colour,
  grain, scale and speed; filmed at 120 fps and slowed, smoke looks
  large; at 25 fps it looks small.
- Start: place on a screen or add blend, then set the black so that
  the element's black disappears without crushing its dark smoke.
- Depart when: the element touches a surface or a person. Roto the
  occlusion by hand.
- Trap: a stock element that shows a filmed edge or a brand mark.
- Needs the owner: a library subscription or a purchase. Nothing is
  bought.

## Crowds and duplication

- Rule: no two copies of a person within the same view, and a
  perspective size by depth: a person at twice the distance is half
  the height in pixels.
- Start: take plates of a real crowd or a few people shot at
  several positions; vary the pose; copy none more than twice; flip
  at most one in four (text, bags and hands betray flips).
- Ran here: a Poisson placement of 60 figures in a 1920 by 300 px band
  with a minimum gap of 60 px fits; at a 90 px gap it did not fill, so
  the gap is the density limit.
- Depart when: a crowd is in focus and close: use real extras.
  Generated crowds are a media-generation job and carry a label rule.
- Trap: identical clothing and walking in step. Offset the time of
  every cycle by a random amount.
- Likeness: no real person's face is used without release
  (`frameworks/landmarks-and-the-dead.md`).

## Choosing

- Fits a still or a locked shot: layers of particles and a radial
  shaft. Not a 3D volume.
- Fits a moving camera through a beam or smoke: a 3D volume pass.
  Not a flat overlay; the parallax shows.
- Fits a tight budget: CC0 elements and 2D layers. Not a library
  purchase without the owner.
- Does not fit: a crowd in a news or event claim. Do not fake attendance.
- These are the profession's practices, not standards.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Blender 5.3 (released 10 November 2026): compositor effects stack, playback
  caching up to 2x faster on GPU, Kuwahara up to 10x faster; Cycles Principled
  BSDF gains Dispersion, anisotropic glass roughness and an NVIDIA DLSS
  viewport denoiser [S16452].
