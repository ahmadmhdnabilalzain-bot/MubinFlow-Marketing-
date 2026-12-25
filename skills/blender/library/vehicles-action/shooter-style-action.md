# Shooter-style action: flashes, tracers, sparks, impacts, cameras

Verified: 2026-12-14 (read in full; node types and camera maths run on
bpy 5.3.1 the same day; no weapon, brand or real person is used).

Read for: a game-style action look made of invented props: muzzle
flash, tracers, sparks, impacts, game cameras and slow motion. No real
weapon, brand or person is copied; props are invented designs (a toy
blaster, a laser-tag emitter, a sci-fi rifle).

Fits: a game-style action look made of invented props: muzzle flash, tracers,
sparks, impacts, game cameras and slow motion.

Not for: any real weapon, brand or person; props are invented designs only.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Stylised game look: EEVEE, emissive streaks and compositor glow fit;
  Cycles volumes do not pay off.
- Photoreal action: Cycles with real smoke fits; EEVEE does not hold
  glass and volumes at hero size.
- Under 50 sparks: particle system fits; a hundred or more need
  geometry-nodes simulation.
- First-person film: 90 degree lens and a second weapon camera fit;
  one wide camera distorts the weapon.
- Bullet time: real high-rate frames and a camera curve fit; a speed
  ramp of finished footage does not give new parallax.

## Map

When a flash or tracer looks fake, read from "Flash and tracers". For
sparks and hits, read from "Sparks and impacts". For first- and
third-person views, read from "Game cameras". For bullet time, read from
"Slow motion".

## Flash and tracers

- Muzzle flash is short: 2 to 4 frames at 30 fps, shorter than the
  shot's shutter; each shot differs in rotation and size. [judgment]
  A flash held for 10 frames reads as a torch.
- Build: an emissive star or cone mesh (emission strength 20 to 200 so
  it blooms), scaled 1.0 then 0.4 then 0 over 3 frames, random Z rotation per
  shot (a driver on the shot count), plus a point light with the same
  3-frame pulse that lights the arm, the wall and the face. [judgment]
- Flash smoke: a small smoke puff (sprite instance or a Mantaflow
  domain of 0.5 m; see fire-smoke-explosions.md).
- Tracers: a thin emissive streak, length 3 to 10 m, moving 80 to
  300 m/s on screen; real speeds are too fast to see, so stylise.
  Build in geometry nodes: Trim Curve on a ray path, Curve to Mesh
  with a small radius, emission 30 to 100 [S620][judgment]. Use one
  colour family per side (warm for one team, cyan for the other).
- Trap: tracers that start at the camera. Start them from the
  weapon's muzzle, offset from the camera, or the viewer sees no origin.
- Trap: streaks too thin to survive downscale to a phone. Make them at
  least 2 pixels wide at 1080 x 1920.
- Glow: use the compositor Glare node, not a blurred copy
  (lens-and-finish-effects.md); keep colour management on AgX or ACES so
  it does not clip.

## Sparks and impacts

- Sparks: points with initial speed 3 to 12 m/s, gravity, life 0.2 to
  0.8 s, emission strength 20 to 200, and bounce on the ground. Two
  routes: a particle system (hair-type render shows lines), or a
  geometry-nodes simulation zone with the Bake node (both exist in
  5.3.1) [S620]. Starting point: the particle route for 50 sparks or fewer;
  geometry nodes for hundreds. [judgment]
- Sparks need motion blur to read as streaks [S609]. Trap: bake
  particles before render or blur is wrong [S609].
- Impact: a 3 to 6 frame package: flash of emissive chips, a dust puff,
  3 to 10 debris pieces (rigid bodies, destruction.md), a decal (a plane
  with an alpha texture, parented to the hit surface), a 1 to 2 frame
  camera nudge. [judgment]
- Decal trap: z-fighting. Offset the decal 1 mm along the normal.
- Ricochet sound is half the effect; cut sound to the flash frame
  (sound-in-blender.md).

## Game cameras

- First person: horizontal field of view 90 to 110 degrees is common in
  games. With Blender's default 36 mm sensor width, focal length =
  18 / tan(FOV / 2): 75 degrees is 23.5 mm, 90 is 18.0 mm, 100 is 15.1
  mm, 110 is 12.6 mm [S620][S613]. Starting point: 90 degrees (18 mm).
  Portrait trap, run on 5.3.1 with an 18 mm lens: on a 1920 x 1080
  frame the horizontal angle is 90.0 degrees, but on 1080 x 1920 with
  the default Auto sensor fit it is 58.7 degrees (the 36 mm sensor
  width is laid along the longer side, so 90 is the vertical angle).
  For 90 degrees horizontal on a vertical frame set the sensor fit to
  Horizontal; the vertical angle is then 121.3 [S40].
- The weapon in view: render the weapon with a narrower lens (about 54
  to 70 degrees) in a second camera layer and composite it over the
  world, as games do, or the weapon distorts. [judgment]
- Head bob: vertical sine 2 to 4 cm at 1.8 to 2.0 Hz when walking, with
  a half-frequency sway; stop it in a fight. Recoil: kick up 1 to 3
  degrees and back in 6 to 10 frames, plus random yaw within 0.5
  degrees. [judgment]
- Third person over the shoulder: camera 2 to 3 m behind, 0.5 m to the
  side, 60 to 70 degrees, with a lag (Damped Track onto a trailing
  target) so it feels like a spring. [judgment]
- Depth of field off or very weak for game looks; if on, set a focus
  object and a high f-stop [S613].
- Trap: a rig that clips through walls. Keep the camera on a curve
  you checked.
- Replays and a "kill cam": slow ramp, then orbit (below).

## Slow motion

- Rule: render the slow part at high frame rate (speed-cues-and-camera.md).
  A 5x ramp over 2 s needs 300 frames at 30 fps playback; that is
  five times the cost of a normal shot. Budget it first.
- Bullet time: freeze the world (time scale near 0.05) and fly the
  camera on a curve with Follow Path; record the camera in real
  frames, the world at a tiny step. [S612][judgment]
- FFmpeg: the tested ramp command is in speed-cues-and-camera.md;
  link [FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md).

## Cost on the rented GPU

Sparks and tracers are cheap; volumes (smoke, flash puffs) and glass
are not. Use EEVEE for previews and Cycles for volumes and hero frames;
price with [the cost page](../../render-engines-and-cost.md).

## Quality gate

Pass when: every flash is 2 to 4 frames; tracers start at a muzzle;
sparks have motion blur; impact package complete; field of view
recorded in degrees and in mm; no real weapon, brand or likeness; sound
cues marked on the timeline.
