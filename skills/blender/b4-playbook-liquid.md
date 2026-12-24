# Playbook: liquid, steam and splash shot

Verified: 2026-12-14 (read in full; fluid domain, diffusion and cache
manual pages re-read; the worked example is a calculation, not a bake,
and the bake figures are checked against the official-binary runs in
`b4-liquids-and-sims.md`: 128 divisions, 24 frames, 256 s, 574 MB).
Arithmetic re-done: 0.25 m / 128 = 1.95 mm; 3,750 s is 1.04 h; USD 0.55 + 1.14 =
1.69; plus 20 per cent is 2.03,
which is AED 7.5 at 3.6725, so "about AED 8" rounds up.

Read for: a pour, a splash or steam over a drink or product, from
brief to FFmpeg finish. Methods: `b4-liquids-and-sims.md`.

## Trigger

A liquid hero (coffee, water, syrup, juice), a vessel or product, a
length, and the look: calm pour, big splash, fizz or steam.

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. **Pick the physics.** Liquid pour, drop and splash, steam, fizz
   (secondary particles). Done when each shot has one solver.
2. **Scale and domain.** Take a supplied, scanned or generated vessel
   model at real scale; fit the domain to vessel
   plus splash; choose divisions so the voxel is about 2 mm for a
   cup (`b4-liquids-and-sims.md` section 2).
3. **Liquid and effectors.** Spout or geometry flow; glass as an
   effector with fractional obstacles; viscosity from the table
   [S804].
4. **Test bake at 64 to 96** divisions, 30 frames, time scale final.
   Done when the motion reads; fix motion before resolution.
5. **Final bake** on a machine chosen by core count; cache All, mesh
   upres 2, speed vectors on [S802]; stop the machine after.
6. **Look.** Material, absorption, a backlight, panels for glass.
7. **Render** from the cache on a card machine; PNG sequence.
8. **Check** and **finish**.

## FFmpeg finish

- Encode from the sequence at the sim's frame rate (30; 24 for a
  cinematic film); the slow motion is already in the solver, so no
  retime.
- Speed ramp only between two baked clips, with a short dissolve; or
  frame blend as a fallback, judged on screen.
- Grade for warm highlights; sound: a pour and a clink from the sound
  pack (`../elevenlabs/sound-effects.md`).

## Quality gate

- No liquid through glass; no leaked volume; liquid meets glass cleanly.
- Mesh smooth at 100%, drops not erased, no ragged outlines.
- Cache complete: every frame present, count equals the range.
- Motion blur on the mesh from speed vectors, not smeared.
- Steam not cut flat at the domain top.
- Render and bake cost within budget; machine stopped.

## Worked example (invented business)

Qahwa Hour, an invented cafe in Al Ain, wants a 6-second vertical cinematic film
of Arabic coffee poured from a dallah into a finjan, 1080 x 1920.
- Solver: APIC, liquid inflow from the spout, glass as effector,
  time scale 0.3, 150 frames at 24 fps, 128 divisions on a 0.25 m
  domain (voxel about 2 mm), mesh upres 2.
- Look: amber absorption, a warm rim, a little steam from a gas domain
  at 64 divisions with low vorticity.
- Cost, example figures to be timed: bake 30 min (measured 27 min on 4
  cores for 150 frames at 128 divisions; USD 0.55 at 1.09 an hour; the
  L40S pod at that Secure Cloud price lists 16 vCPUs on Runpod's pricing
  page, read 2026-12-14, so the bake and the render can run on the same
  pod and the 8-core figure is a floor) [S23], render 150 frames at 25 s
  on the card:
  3,750 s = 1.04 h, USD 1.14. Total USD 1.69, plus 20% is USD 2.03,
  about AED 8 [S23][judgment].
- Finish: 24 fps encode, a soft cardamom-gold grade, the pour sound,
  a 1-second end frame with the cafe name in shaped Arabic
  (`three-d-arabic-text.md`, flat).
- Gate: liquid sits inside the finjan, the Arabic reads right to left.
- Why it fits: a calm pour into a vessel suits APIC; FLIP would be noisier, a
  displacement shader cannot touch glass, a particle scatter cannot form a
  surface.

Reason: for passers-by choosing a cafe, to make them come in for coffee;
from the morning-pour script.

## Failure modes

- Surface stepping: resolution too low or mesh smoothing too low.
- Volume loss: raise particle radius [S800]; keep the narrow band
  thin (the manual: a wide band can fill an inflow region) [S800].
- Pour looks like jelly: viscosity too high; check the table [S804].
- Liquid vanishes at a wall: obstacle distance and threshold
  [S800]; the domain edge cuts it.

## Choosing

Deepened 2026-12-14, read in full; the solver and cost decisions are in
b4-liquids-and-sims.md.

- A calm pour or a splash that must look physical: a fluid bake
  here; not a faked wobble, which fails on a close shot.
- A hero liquid in a tight macro: more voxels and a longer bake on
  a many-core machine; not a coarse bake smoothed after (surface
  stepping shows).
- A background liquid or a stylised drink: a cheaper solver or a
  shader with animated noise; not a full bake for a shot the viewer
  glances at.
- A brief with a deadline under a day: choose steam, a drip or a
  stylised swirl (b4-abstract-loops.md); not a splash, which needs
  test bakes and re-bakes.
- Near alternative: a filmed liquid composited over a 3D product,
  when real liquid is on hand and the product is 3D.
