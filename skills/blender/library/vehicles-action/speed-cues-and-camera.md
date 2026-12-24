# Speed cues, motion blur, shake and speed ramps

Verified: 2026-12-14 (read in full; Blender 5.3.1 manual and bpy 5.3.1;
the FFmpeg 6.1.1 commands below re-run on test clips the same day).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: making a car, a bullet or a debris cloud look fast, setting
the shutter, adding camera shake, and slowing or speeding a shot.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Hero shot with real blur: Cycles motion blur fits; vector blur does
  not (smears edges, fails on spinning wheels).
- Cheap background streaks: vector blur fits; rendered blur costs more.
- Slow motion of a simulated event: real high-rate frames fit; FFmpeg
  interpolation does not (warps edges and spokes).
- Mild 1.5x ramp on smooth content: minterpolate fits; on cars it does
  not.
- Handheld feel: a capture add-on fits; hand-keyed noise does not
  match real shake. Locked-off hero shots need neither.

## Map

When a shot looks slow, read from "Cues that make speed". For blur
settings, read from "Motion blur". For shake, read from "Shake". For
slow motion and ramps, read from "Speed ramps and slow motion".

## Cues that make speed

Speed is read from the background, not the car. In order of effect:
- Low, wide camera: a lens of 18 to 28 mm, camera 0.3 to 1.0 m above
  the road, close to passing objects. A long lens compresses space and
  the same car looks slower. [judgment]
- Rhythm in the background: posts, lamps or barriers passing every 0.4
  to 1.0 seconds. Fewer than one a second reads as cruising. [judgment]
- Blur on the road and the wheels, sharp car (tracking shot): the
  car is steady in frame while the world streaks [S618].
- Particles from the car: dust, tyre spray, sparks, heat shimmer.
- Camera shake that grows with speed; a small bump on kerbs.
- Sound: engine pitch, wind, Doppler on a pass (see
  [sound-in-blender.md](../../sound-in-blender.md)).
- Trap: a car at 200 km/h on an empty plain looks parked. Give it
  scale references.

## Motion blur

- Settings: Render, Motion Blur; Position (start, centre or end on
  frame), Shutter in frames, optional Rolling Shutter and a shutter
  curve [S609]. In the script: `render.motion_blur_shutter` and
  `render.motion_blur_position` [S620].
- Shutter 0.5 frame is a 180 degree shutter, the film default;
  1.0 is a 360 degree shutter. Starting point 0.5. Depart when: a hard,
  staccato action look (0.25 to 0.35); a dreamy night drive (0.7 to
  1.0). [judgment]
- Limits: not for orthographic cameras; the movement of lights is
  ignored, so lights that travel with the camera give wrong blur
  [S609]. Bake particles and other physics first or the blur is
  inconsistent [S609].
- Cycles blurs object transforms across the shutter, driver-driven wheels
  included: on the proxy car a 0.5 shutter changed 2,696 of 129,600 pixels of
  a 480 x 270 frame against shutter 0 [S620]. EEVEE has `motion_blur_steps`
  and `motion_blur_max` settings; each step re-evaluates the scene,
  so cost rises with steps [S620][S618]. Use Cycles for hero shots.
- Cheap alternative: render the vector pass and blur in the
  compositor (Vector Blur); the pass is disabled when motion blur is
  on [S618]. Trap: vector blur smears across object edges and fails
  on fast-spinning wheels; use it for backgrounds only.
- Rolling shutter: a small Top-Bottom effect bends verticals in a
  whip pan, as on a phone or action camera [S609]. Use it only when
  the story is "filmed on a phone".
- Wagon-wheel trap: a wheel turning near a multiple of the frame rate
  looks still or backward when there is no blur. Keep motion blur on
  for wheels; if a client turns it off, render at 60 fps.
  [judgment]
- Trap: blur on a camera cut. Blur needs frames before and after;
  render two extra frames at each end of a shot.

## Shake

- Starting point: the Camera Shakify extension (code GPL-3.0, the shake data
  CC0; Blender 4.4 and later, version 0.5.1) [S614][S623]; or the
  Handheld Loop extension (loop-perfect handheld, GPL-3.0) [S614].
  Use the F-curves they make; do not hand-key shake.
- Without an add-on: a Noise F-curve modifier on camera rotation,
  strength 0.3 to 1.2 degrees, scale 4 to 8 frames, on three axes with
  different phase. For the same look at a longer lens use a smaller
  angle: pixel shake grows with focal length. [judgment]
- Depart when: a locked-off hero shot, or a chase where the camera
  car is rigid: no shake, or only a bump at an impact.
- Impact shake: a decaying sine on camera position, 6 to 12 frames,
  peak 2 to 5 cm; start it on the impact frame, not before. [judgment]

## Speed ramps and slow motion

- Decision rule: slow motion needs real frames. Render the slow part
  at 3 to 5 times the final frame rate (150 fps for a 5x ramp to 30
  fps). Keep the shutter at 0.5 frame: Blender counts shutter in frames
  of the scene rate, so 0.5 at 150 fps is 1/300 s, the blur of real
  high-speed footage played slowly. Do not stretch 30 fps blur.
  [judgment]
- Cost: frames scale with the slow-down. A 2 second shot slowed 5x at
  30 fps needs 300 frames, not 60; budget before promising it (see
  [sim-caches-and-cost.md](sim-caches-and-cost.md)).
- Simulation time: scale Mantaflow Time Scale (low is slow motion)
  [S600], or the rigid body world Speed [S607], then bake again; do not
  retime a baked cache by stretching it unless the sim is smooth.
- FFmpeg ramp, tested (FFmpeg 6.1.1): a source at 150 fps, normal for
  1 s, 5x slow for 1 s, normal for 1 s. Output was 210 frames at 30 fps
  (30 + 150 + 30), run 2026-12-24 [S617]:
  ```
  ffmpeg -i in150.mp4 -filter_complex \
  "[0:v]trim=start_frame=0:end_frame=150,setpts=PTS-STARTPTS,\
  select='not(mod(n,5))',setpts=N/(30*TB)[a];\
  [0:v]trim=start_frame=150:end_frame=300,setpts=PTS-STARTPTS,\
  setpts=PTS*5[b];\
  [0:v]trim=start_frame=300:end_frame=450,setpts=PTS-STARTPTS,\
  select='not(mod(n,5))',setpts=N/(30*TB)[c];\
  [a][b][c]concat=n=3:v=1[v]" -map "[v]" -r 30 out.mp4
  ```
- Synthetic blur from high-rate frames: `tmix=frames=5` then keep
  every fifth frame turned 450 frames into 90 (run 2026-12-24)
  [S617]. The chain must end in `setpts=N/(30*TB)`: without it the
  dropped frames are refilled by duplication. Use it
  to build a 180 degree look from 150 fps renders, with weights "1 1
  1" for a shorter shutter.
- Interpolation: `minterpolate` makes new frames by blending,
  duplicating, or motion compensation (`mi_mode=mci`) [S617]. Tested
  `fps=48:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` on a 24
  fps test; it doubled the frames. Starting point: do not use it on cars or
  wheels; it warps spokes and edges. Use it only for 1.5x or less
  on smooth clouds or text. Check frame by frame before delivery.
- Audio during a ramp: `atempo` accepts 0.5 to 100; above 2 it skips
  samples, so chain two instances [S617]. A 2 s sine at `atempo=3`
  ran without error on 6.1.1, so the range is not the limit; the
  skipped samples are [S617]. Best: cut sound by hand and
  leave the ramp silent or with a whoosh.
- Trap: ramping a clip with burnt-in sound design. Ramp picture only
  and re-lay sound on the final timeline.

FFmpeg tool detail:
[FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md).

## Quality gate

Pass when: shutter and position recorded; wheels checked on a frame
pair for the wagon-wheel effect; the ramp's output frame count equals
the plan (count with `ffprobe`); no frame repeats at ramp joins
(step through the joins by eye).
