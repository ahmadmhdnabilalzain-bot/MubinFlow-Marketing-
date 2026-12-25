# Vehicles: modelling, kitbash and rigs

Verified: 2026-12-14 (read in full; the Extensions API list of 1,749
extensions re-read the same day; the car proofs re-run on bpy 5.3.1; the Poly
Haven and ambientCG licence
pages S615, S616 re-read: CC0, commercial use allowed).

Read for: building or choosing an invented car or truck, rigging
wheels, steering and body motion, and which add-ons are safe to use.
Driving the rig is in vehicle-motion-paths.md; paint and glass in
vehicle-materials-lighting.md.

Client pieces: the object comes from a generated, scanned or supplied
model (SKILL.md principle 12, `LEDGER.md` 5bd). Shapes built by script
here are for tests and camera plans only.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Hero close-up of paint and reflections: subdivision model fits; bevel
  plus weighted normals does not (facets show in mirror reflections).
- Car under 5% of frame or moving fast: bevel kit-bash fits; a
  subdivision hero wastes modelling time nobody sees.
- Straight driving, no skid: one-number wheel driver fits; physics
  wheels do not (unstable, hard to art-direct).
- Skid, drift or burn-out: driver with a slip factor fits; a plain
  no-slip driver does not (wheels cannot turn faster than the ground).
- Add-on rig (Rigacar) fits a game export; it does not fit a headless
  job until tested on 5.3. The script rig fits every headless job.

Run here: the rig was built and checked in Blender 5.3.1 (wheel angle
equals -distance / radius at frame 48; frames rendered at 320 x 180 and
encoded by FFmpeg); the proofs are `scripts/b2-proofs.py`.

## Map

When you need a car model, read from "Model or kit-bash". When the
wheels must turn, read from "Wheels". For steering and body roll, read
from "Steering and body". For add-ons, read from "Add-ons".

## Model or kit-bash

- Starting point: a proxy first (box body, four cylinders) to prove the move
  and the cost, then the hero model. The proxy in
  `scripts/vehicle-path-rig.py` is the template. [judgment]
- Work in metres at real size: a saloon is about 4.5 m long, a wheel
  radius 0.30 to 0.40 m. Apply scale (Ctrl-A) before any physics or
  driver: Blender states rigid bodies should have scale applied unless
  scale is animated [S606]. [judgment] for the car sizes.
- Hero body: subdivision surface with support loops, or bevel plus
  weighted normals for hard-surface kit-bash. Decision rule: closeups
  of paint reflections need subdivision (clean reflection lines);
  background and fast-moving cars can be bevel plus weighted normals.
  Depart when: a car is under 5% of frame height; a low-poly body
  with a good shader is enough. [judgment]
- Trap: reflections show every dent. Judge the model in a dark studio
  with a white-strip light before it gets paint, never in flat light.
- Invented designs only. Do not copy a real maker's grille, badge,
  silhouette or paint scheme; the brief and the licence rules forbid it.
- We take no free-library part; build what we need. For the record,
  Poly Haven models, textures and HDRIs are CC0, any use
  including commercial, no credit needed [S615]; ambientCG assets are
  CC0 [S616]. Check each asset's own page before use. Cars on those
  sites may be real makes: use them for props, not as the hero.

## Wheels

- Wheel mesh axis along X (apply rotation so the object rotation is
  zero). Rolling without slip: angle = distance travelled / radius.
- Starting point: one animated number, `travelled` (metres), on a root empty,
  linear interpolation; every wheel's X rotation is a driver
  `-dist / radius`; the path position is a driver on the Follow Path
  offset. One value means wheels cannot slip and retiming the shot
  is one curve edit. A simple expression runs without Python being
  enabled and quicker than a script [S618]. The sign depends on the
  axis: tested, a car driving along +Y needs `-dist / radius`
  [S620].
- Depart when: a skid, burn-out or drift: wheels turn faster or slower
  than the ground. Then add a slip factor: `-dist * (1 + slip) / r`.
- Trap: a scaled wheel or a radius typed from memory. Measure the
  wheel's real radius (half the tyre height) and put it in the
  expression; 5% error is visible as a slide at 100 km/h. [judgment]
- Trap: motion blur of fast-spinning wheels. Wheels at highway speed
  turn about 12 revolutions a second (90 km/h on a 0.34 m wheel is
  11.7 turns a second); a 180 degree shutter at 30 fps smears each
  spoke into a disc, which is correct. Do not "fix" it; see
  speed-cues-and-camera.md for the wagon-wheel trap.

## Steering and body

- Front-wheel steering angle for a turn of radius R and wheelbase L:
  angle = atan(L / R) (the bicycle model). With a path, R is the
  path radius at that point, so bake the heading to keyframes and set
  steering = atan(L x heading change per metre). Starting point: bake with a
  script, then smooth the F-curve. [judgment]
- Body roll and pitch: lean away from the turn and nose-dive under
  braking. A readable starting point is 1 to 3 degrees of roll for hard
  cornering and 1 to 2 degrees of pitch for braking, driven from the
  second difference of `travelled` and the heading change. Too much
  reads as a toy. [judgment]
- Suspension on rough road: a noise F-curve modifier on body Z of
  1 to 3 cm at 8 to 12 Hz reads as a settled car. Stiff sports cars
  need less. [judgment]
- Trap: a Follow Path car that "floats" through a bend. The path
  gives heading but no weight; add roll and a small yaw overshoot.

## Add-ons

All below were read on 2026-12-13; licence, version and the lowest
Blender they declare come from the Blender Extensions API [S614] or
the repository's own LICENSE file. Details are in repos-vehicles-action.md.

- Rigacar (digicreatures): generates a car rig in seconds, wheel
  automation, bakes for export; GPL-3.0 [S622]. LICENSE read again
  2026-12-14 (GPL-3.0); the repository's last-push date could not be
  re-read, since GitHub's API refused this session. Not tested on 5.3
  here. [unverified]
- Wheel-O-Matic 1.0.2: automatic wheel rotation in any direction;
  GPL-3.0-or-later, Blender 4.2 and later, no upper limit, re-read
  2026-12-14 [S614].
- SPEEDZONE 2.0.14: car path animation with variable speed; its
  manifest allows Blender 4.3 to 5.1 only, so skip it on 5.3
  (re-read 2026-12-14) [S614].
- Rule: an add-on's own code keeps its licence; the render you make
  with it is the client's work (LEDGER 4gu). Where an add-on cannot be
  run headless, rebuild its idea with the script, as here.

Guidance for marketers, not legal advice; confirm with the licence
text or counsel before acting.
