# Tracking and stabilising

Verified: 2026-12-10 (Blender 5.3).

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: the Movie Clip Editor: 2D stabilisation, point tracks,
camera and object solves, and placing 3D or titles into live
footage. The engine refuses `fix` (stabilising); a stabilised clip is
made in a separate job and imported as the source (engine-support.md).

## Choose the move

| Need | Method | Cost |
|---|---|---|
| Steady a handheld shot | 2D stabilisation | low; crops in |
| A title pinned to a surface | point track, one or four points | low |
| A 3D object in a moving shot | camera solve | medium; shot must suit |
| A pan from a tripod | tripod solve (rotation only) | low [S33] |
| Moving object in a locked shot | object solve | high |

If the shot has no parallax (a flat wall, a screen) a point or
plane track is enough; a camera solve needs parallax. [judgment]

## 2D stabilisation

How it works [S17]:
- Tracks give location; a second set gives rotation and scale. Use
  tracks far from the centre and symmetric on both sides for
  rotation.
- It crops: stabilised frames show moving black borders, the
  "dancing" edges. Autoscale finds the least zoom that removes them;
  a very jumpy shot makes it zoom too far [S17].
- Expected position, rotation and scale controls let a deliberate
  pan survive instead of being stabilised out [S17].

Rules:
1. Stabilise location first; add rotation only if the horizon visibly
   rocks. Slow minor sway is often better left in [S38].
2. Zoom budget: 5 to 8% is invisible; above 12% resolution loss shows
   on 1080p from a 1080p source. Shoot at 4K (a camera setting) for
   a stabilised 1080p film; do not generate or upscale to 4K for it.
   [judgment]
3. Never stabilise a shot that is already locked; it adds a robotic
   float.
4. Re-run the track with a different pattern size if a track jumps.

## Point tracks

- Pick high-contrast corners that stay visible and in plane; avoid
  reflections, moving people and edges that slide with parallax.
- Track forward, then backward from the end; use the one with the
  lower error, and keep tracks on both sides of a gap.
- Check by watching the marker on the frame with the biggest move.
  The agent can check track length and per-track error; whether a
  marker "sticks" is `viewer-or-check`.

## Camera solve

- The solver needs at least eight common tracks on both selected
  keyframes [S34]. More tracks do not make a solve better; clean
  tracks do [S34].
- Camera and object motion can be solved, tripod shots too [S35].
- Steps: set the sensor and focal length from the camera data;
  track 12 to 20 clean points across the frame at several depths;
  pick keyframes with good overlap and parallax; solve; read the
  solve error.
- Accept a solve at under 0.5 pixel average error; between 0.5 and 1,
  fix or delete the worst tracks; above 1, track again or avoid the
  3D insert. [judgment]
- Set the scene orientation (floor, origin, scale) from tracks on the
  ground, then align the CG camera.
- Lens distortion: undistort the plate before compositing a CG
  element, then redistort the composite, or the CG will slide near
  the edges. [judgment]

## Placing 3D and titles into footage

1. Solve; set up the floor and a shadow catcher plane.
2. Match light: direction and softness from the plate; a probe or
   HDRI from a photo of the set if shot; same colour temperature.
3. Render the element with an alpha, shadow and, if needed, a
   reflection pass.
4. Composite: match black point, grain and motion blur; add a contact
   shadow; add the plate's lens softness.
5. Titles in 3D (a sign, a wall): track as a plane; for flat
   on-screen titles do not track.

## Failure modes

- Object slides: a track slipping, or parallax ignored; add tracks
  at other depths.
- Object floats: missing contact shadow or wrong scale.
- Wobble after stabilising: rotation stabilised from near-centre
  tracks.
- Warped edges after undistort: wrong focal length or lens model.

## Quality gate

Solve error recorded; zoom percentage recorded; five sample frames
compared against the plate for slide; any CG object checked on its
first, last and fastest-move frames. "Sticks" and "feels
stable" are `viewer-or-check`.
