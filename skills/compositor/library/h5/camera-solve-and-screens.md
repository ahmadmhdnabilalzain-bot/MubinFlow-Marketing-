# Camera solve, screen replacement, face tracking

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

When you need X, read from the line of Y:
- An element that must sit in 3D space: "Camera solve".
- A phone, TV or monitor with new content: "Screen replacement".
- A face or a limb that must carry something: "Face and object
  tracking".
- Which route for which brief: "Choosing".

## When to use

Use after `playbooks/track-and-attach.md` shows that a 2D or plane
track is not enough. The Blender tracking and solve controls are
in `../../../blender/tracking-and-stabilisation.md` (pack-level
file); this file adds the quality tests and the failure cases.

## Camera solve

- What a solver does: it finds the camera path and the 3D position of
  tracked points from their motion. It needs parallax: a camera that
  moves sideways, with points at different depths. A camera that only
  turns on the spot has none; Blender has a Tripod solve for that and
  warns that more tracks do not help; 5 to 10 on frame is usual
  [S7209].
- Rule: solve with the lens known. Refine focal length, optical centre
  and distortion only from a close first guess; it fails when the
  start is far off [S7209].
- Start: 12 to 30 tracks spread over the frame and over depth, each
  lasting more than 25 frames [judgment]; remove tracks that are on
  reflections, moving things, or low-contrast edges.
- Clean up: delete tracks that are short or whose reprojection error
  is high; the cleanup in Blender has both limits [S7209].
- Quality: target an RMS reprojection error under 0.5 px on a 1080
  frame, under 1 px at 4K [judgment]. Ran here (OpenCV calibration on a
  synthetic checkerboard): track noise of 0.1, 0.3 and 0.8 px gave a
  solve RMS of 0.13, 0.42 and 1.12 px; the focal length stayed within
  0.5% of 1400. The RMS follows the tracker's noise, so it measures the
  tracks, not whether the camera is right.
- Test of the solve: place a cube on the ground at the origin and
  play it; it must not slide or swim at any frame, including the ends.
- Depart when: a rolling-shutter phone plate (`camera-match.md`),
  heavy motion blur, or a plate with a fade or a dissolve. Plane-track
  or reshoot.
- Trap: a good RMS and a drifting scale. Scale comes from a measured
  distance on set (a door, a tape), and a solve without one gives
  arbitrary units.
- Trap: a zoom in the shot. A solve with a fixed focal length fails;
  ask for lens data or solve with a varying focal length.

## Screen replacement

- Rule: four corner pins from a plane track give the position; the
  content is then matched: black level lifted to the real screen's
  black, a little glow, the screen's reflection kept, a bezel hide.
- Start: lock the corner points on the screen's inner edge. Ran here:
  tracked corners with 0.5 px of noise had a jitter RMS of 0.72 px;
  a Savitzky-Golay smooth (window 15, order 2) cut it to 0.29 px.
  Smooth the track, not the picture.
- Reflection: the plate's reflection is multiplied over the new
  content, 10 to 30% [judgment]; a cut-out of a hand in front of the
  screen is a separate matte.
- Depart when: a screen with a visible moire, a fast scroll, or
  more than 50% of it covered by a hand. Do a screen from a filmed
  capture in the right frame rate.
- Trap: the frame rate. A phone screen at 60 Hz filmed at 25 fps
  shows rolling bars; record the new content with the same bars or
  none at all, and say which in the pass.
- Content: a real app screen is product truth
  (`frameworks/product-truth-and-honest-edits.md`); never fake
  results or figures that the product does not give.

## Face and object tracking

- Face landmarks come from a model such as MediaPipe's Face
  Landmarker (Apache 2.0 code) [S7218]. Use them to place a mask for
  a local grade or a beauty pass (`clean-plates-and-beauty.md`).
- Rule: landmarks jitter; smooth them as above, and re-check every cut.
- Depart when: the face is turned past 60 degrees, covered, or tiny
  in the frame. Hand track.
- Trap: a landmark mask on a hijab or a covered face. The model may
  mark hair or fabric as skin. Judge on the frame. Never alter a person's
  dress or body shape in a pass (`uae.md`).
- Likeness and consent: any digital change of a real face needs the
  person's written say (`frameworks/landmarks-and-the-dead.md`).

## Choosing

- Fits a camera that travels past a set: a 3D solve. Not a 2D track.
- Fits a flat surface with any camera: a plane track. Not a solve.
- Fits a pan from a tripod: a tripod solve or a 2D track. Not a full
  solve; there is no parallax.
- Fits a phone plate: rolling-shutter fix first.
- Fits a still set that must become a 3D model (a shop, a stand):
  COLMAP, structure-from-motion under the new BSD licence [S7219]; not
  run here (no capture set). Not a film solve.
- Does not fit: a shot with no stable points (water, sky, a blank
  wall). Reshoot with markers.
- These are the profession's practices, not standards.
