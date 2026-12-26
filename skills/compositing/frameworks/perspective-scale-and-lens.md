# Perspective, scale and lens

Verified: 2026-12-06

## When to use

Placing an insert in a plate so that it stands in the same space: the
right size, the right angle, the same lens. Not for flat graphics on
the screen.

## Reading the space

1. **Horizon line**: the eye level of the plate's camera. Lines that
   run away from the camera on the ground meet on it. Everything at
   the camera's height has its base below the horizon, and its top
   on it. Find it from two receding lines (a table edge, a floor
   tile run).
2. **Surface plane**: the plane where the insert stands; the base of
   the insert sits on the plane at the right depth. Closer to the
   camera means lower in the frame (on a ground plane) and larger.
3. **Scale**: a known object in the plate gives size: a coffee cup is
   about 8 to 9 cm wide, a door about 200 cm high, a standard hand
   about 18 cm long. Compute the insert's size from its real size.
   [judgment]
4. **View angle**: the insert's view must match: a pack photographed
   from above cannot stand on a counter seen from the side. Within
   10 degrees of the plate's camera angle; more is a new photograph.
   [judgment]

## Lens

- **Focal length and distortion**: a wide lens stretches things near
  the frame edge; an insert near the edge needs the same stretch.
  A telephoto lens flattens depth; an insert from a wide product shot
  looks bulging beside it.
- **Depth of field**: the distance range in acceptably sharp focus
  [S20]. An insert at a depth the plate has out of focus must be
  blurred by the same amount; at the focus plane it is sharp. A
  quick test: the insert's blur equals the blur of the plate's
  objects at the same depth.
- **Bokeh and highlights**: out-of-focus highlights in the plate are
  discs; put the same shape on the insert's highlights if they are
  out of focus.
- **Chromatic fringe**: a lens fails to focus all colours at one point
  and gives colour fringing at high-contrast edges [S23]; if the plate
  shows it, add a 1 px red and blue split to the insert at the edges
  and at the same strength.
- **Vignette and flare**: if the plate has them, the insert sits under
  the same vignette (apply them after, over both) and the flare crosses
  both.

## Motion

- **Rolling shutter**: on a fast pan, vertical edges lean [S24]; an
  insert needs the same lean or the plate must be corrected first.
- **Motion blur**: the integration of the movement over the exposure
  [S10]; a moving insert gets the plate's blur length: with a 180
  degree shutter, half the frame interval [S29]. Measure it on a
  moving plate object before assuming 180. [judgment]
- **Parallax**: when the camera moves, near things move more than far
  ones. An insert at the table must move with the table, not with the
  background. A flat track gives parallax errors on a deep move: use a
  planar track on the surface or a solved camera.

## When the insert looks like a miniature

A "toy" or "model" look is a depth-of-field and scale cue: a thin
sliver of focus and strong blur at close range read as small. Test in
this order; fixing the insert while the plate is wrong makes both
wrong. [judgment]

1. **The plate first.** Measure the plate's own blur on a plate object
   at the insert's depth (10 to 90 per cent edge width, in px, at a
   frame 1080 px wide; scale per
   [track and attach](../playbooks/track-and-attach.md)). A generated
   plate is often the inconsistent one: its blur may be stronger than
   its stated lens allows. If so, match the plate, not the physics:
   give the insert the plate's blur and do not re-focus the insert.
2. **Then the physics.** Blur disc on the sensor, c = f^2 x |d - s| /
   (N x d x (s - f)) [S20] (f focal length, N f-number, s focus
   distance, d subject distance, one unit). Pixels = c / sensor width
   x frame width. Compare with the plate's measured blur at that
   depth and with the insert's. Assume the sensor width and say so.
3. **Cheapest fix first:** (a) aperture or focus change (stop down or
   move the focus plane: a re-blur of the plate, not the insert);
   (b) distance (move the insert back, resize by the same ratio);
   (c) scale and viewing angle (a high, steep view reads small;
   bring the angle within 10 degrees of the plate's).
4. **Further causes, and the test for each:** viewpoint height (eye
   level above the subject: lower it); saturation (a heavy, even
   saturation reads as paint: compare with a plate object); focus
   too shallow for a close subject (the same disc at a smaller
   subject distance); frame rate and motion scale (a small thing
   moves fast in frame: slow the move or the retime by the scale).

Worked case (invented): a supplied photograph of a lantern on a
generated shelf, 50 mm lens, f/2.8, focus 2 m, back wall 6 m, full
frame sensor 36 mm. c = 2500 x 4000 / (2.8 x 6000 x 1950) = 0.305 mm;
at 1080 px wide that is 0.305 / 36 x 1080 = 9 px. The plate's wall
edge measures 24 px: the plate is 2.6 times too soft for its lens.
Match the plate's 24 px on the lantern's background-side edges before
touching the lantern's own focus. [judgment]

## Tests

- Horizon and base: draw lines on three frames; the insert's base
  lies on the surface plane at one depth.
- Size: the insert against a known object, within 5 per cent of the
  real ratio. [judgment]
- Blur: measure edge softness (width of the 10 to 90 per cent edge
  transition) of the insert and of a plate object at the same depth;
  within 0.5 px at a frame 1080 px wide (a 1080 x 1920 vertical;
  other sizes: [track and attach](../playbooks/track-and-attach.md)).
  [judgment]

## When the standard move is wrong

- A 3D camera solve is overkill for a locked shot; a plane and a
  scale are enough.
- A hero product on a generated plate often shows a different
  perspective than the plate suggests (a generated scene may have
  inconsistent perspective). Trust the horizon of the surface where the
  product sits, not the room.

## Failure modes

- The insert lies on a different plane than the one that its shadow
  shows.
- A sharp insert at a blurred depth.
- A pan in which the insert slides against the surface.
