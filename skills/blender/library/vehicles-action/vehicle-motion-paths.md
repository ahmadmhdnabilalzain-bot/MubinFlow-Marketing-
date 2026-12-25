# Vehicles: driving, chases, camera cars and drones

Verified: 2026-12-14 (read in full; manual pages S605 to S608 and S612
re-read; the car proofs in `scripts/b2-proofs.py` re-run on bpy 5.3.1:
car rig, ffmpeg, rigid drop, breakable constraint, mass and materials
all printed ok. The gas proof in that script crashes on the PyPI bpy
build, as every Mantaflow bake does there; see
`../../b4-liquids-and-sims.md`. S618 is a vendor blog, so the
camera-car habit it backs is [judgment]).

Read for: moving a car along a road or by physics, building a chase,
and placing a camera car, rail or drone camera. Speed cues are in
speed-cues-and-camera.md; the script is `scripts/vehicle-path-rig.py`.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Art-directed drive on a road: Follow Path fits; physics does not
  (cannot be directed to hit a mark).
- A crash: path then physics hand-off fits; a fully physical car does
  not (no vehicle solver; it tumbles unpredictably).
- Chase with a rival: two paths on one clock fits; one path with a
  copy does not (no gap or overtake can be timed).
- Rigid camera car: parented camera fits tracking shots; it does not fit
  a floaty drone look (use a rail curve with lag).
- Drone or crane: separate curve with lag fits; a parented camera
  inherits body roll and does not.

## Map

When a car must follow a road, read from "On a path". For a skid or
crash, read from "By physics". For a chase, read from "Chases". For a
camera that rides or flies, read from "Camera cars and drones".

## On a path

- Follow Path positions an object on a curve by Evaluation Time or by
  Offset Factor (0 to 1); Follow Curve makes it turn with the curve
  [S612]. Starting point: Fixed Position on, Offset Factor driven by the
  `travelled` number divided by the curve length, so speed is in
  metres per second and retiming is one edit.
- The constraint adds the owner's own world position and rotation to
  the curve position. To sit exactly on the curve, zero the owner's
  location and rotation first (Alt-G, Alt-R); this is the documented
  cause of a car appearing off the road [S612].
- Speed in kilometres an hour to metres a second: divide by 3.6.
  90 km/h is 25 m/s; at 30 fps that is 0.83 m a frame.
- Curve length: `spline.calc_length()` gave 169.19 m on the test road,
  equal to the sum of the evaluated polyline (169.2 m); the script uses
  it. Scale the result by the object's scale. [S620]
- Depart when: the car must speed up and brake. Replace the linear
  `travelled` curve with an ease-in, ease-out, or a table of speeds
  integrated to distance. Check: the curve's slope never goes
  negative unless the car reverses.
- Trap: constant speed looks like a train. Add 3 to 8 per cent speed
  variation over 2 to 4 seconds. [judgment]
- Trap: road curves with sharp Bezier corners. A car cannot turn on
  the spot; use Auto handles and a radius at least 3 x the wheelbase.

## By physics

- Blender has no raycast-vehicle solver in its rigid body system;
  the rigid body world has active and passive bodies, constraints and
  a cache [S605][S607]; no wheel-and-suspension solver is listed. A
  "real" driven car is built from a chassis,
  wheels as cylinders and hinge or motor constraints [S608]; it is
  unstable and hard to art-direct. [judgment]
- Starting point: keyframe the car on the path (art-directed), and use physics
  only for what the car hits or sheds (crash, debris, cones).
- Hand-off trick: animate the car with Animated ticked, then untick
  it on the impact frame; the physics takes over with the last
  position and velocity [S606]. This gives a car that drives where you
  want and then crashes by physics.
- Stability: raise substeps per frame and solver iterations before
  anything else; keep bodies at least about 20 cm across; small or fast
  bodies tunnel, and mesh collision shapes have no thickness, so use
  convex hulls or add collision margin [S606]. Past roughly 1,000
  substeps look for another fix [S606]. Defaults read on 5.3.1: 10
  substeps per frame, 10 solver iterations, a new body's shape Convex
  Hull with margin 0.04 m, mass 1, friction 0.5, bounce 0 [S40].
- Bake to keyframes (Object, Rigid Body, Bake To Keyframes) to edit the
  result or move it between files [S606]. Save the file first; an
  unsaved cache lives in memory [S607].

## Chases

- Method: two or three cars on separate paths sharing one clock
  (`travelled` per car). Gap in metres = speed x time gap; a one
  second gap at 25 m/s is 25 m. Overtakes need the faster car's
  `travelled` curve to cross the other's.
- Starting point cuts: wide establishing (2 s), side tracking (1.5 s), low
  front wheel (1 s), driver cutaway, chase-camera over the roof, wide
  again. Cut on a speed cue (a passing post), not on the beat. [judgment]
- Add oncoming and parked traffic as instances on parallel curves
  (geometry-nodes instancing; see three-d-geometry-nodes.md).
- Trap: all cars at the same speed with the camera locked to one: the
  background streams but the rival never gains. Animate the gap.

## Camera cars and drones

- Camera car: a camera parented to the car root with a Track To
  constraint on the car (the script's `chase` and `side` modes). The
  car stays sharp and the road streaks, as in a real tracking shot
  [S618].
- Rail or crane: a second curve with its own Follow Path and a Damped
  Track on the car. Lag the track by a few frames (animate a
  separate target empty that trails the car) for a human operator feel.
- Drone: a spline with a smooth speed curve, 1 to 3 degrees of roll
  in banks, 35 to 24 mm wide lens, and a slow start. Add the shake
  only after the move is right. [judgment]
- First-person bonnet or in-car: camera 1.2 to 1.4 m above ground,
  inside the cabin, 18 to 24 mm; keep the dashboard clean of real
  maker logos.
- Depth of field: set a focus object (the car) so focus follows it;
  f-stop lower means stronger blur [S613].
- Trap: parented cameras inherit body roll. For a stable horizon, parent
  to a smoothed copy of the root, not to the sprung body.

## FFmpeg finish

The render is an image sequence; FFmpeg encodes and times it (link
[tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md)).
Speed ramps and frame-rate conversion are in speed-cues-and-camera.md.
