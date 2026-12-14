# The flythrough and the hero shot

Verified: 2026-12-13 (bpy 5.3.1, run headless; manual 5.3).
Defaults (samples, bounces, clamp, camera, clip, motion blur) re-run on
bpy 5.3.1 on 2026-12-14 and unchanged [S19006].


Read for: camera paths over a city, lens, scale cues, motion blur and
depth of field across a large scene, and what makes a city read as
real and not as a model. General lens choices are in
three-d-lighting-camera.md; compositor blur in
lens-and-finish-effects.md; the cost of the frames in
city-render-cost.md.

## 1. Plan the shot in metres

- **Decision rule**: write the shot as a table before any path:
  start point, end point, height, speed in metres per second, look
  target, duration. A 15 s shot at 25 frames a second is 375
  frames. [judgment]
- **Default for an aerial reveal**: start low over water (30 to 60
  m), climb to 150 to 300 m while moving toward the skyline at 20 to
  40 m/s, tilt down slightly as the towers rise, hold the last 2 s
  steady for the title. [judgment]
- **Depart when**: the brief is a street-level or drone-in-street
  shot; then speed falls to 6 to 12 m/s and the level of detail
  rules change (city-buildings-procedural.md).
- **Trap**: a speed chosen by feel from the viewport. A camera at 80
  m/s over a 2 km skyline crosses it in 25 s; a viewer reads that as
  a crawl, one at 8 m/s over towers as a stall. State the figure and
  judge by the playblast, noting that the agent cannot see it.

## 2. Camera paths

- Fly the camera on a curve with the **Follow Path** constraint and
  animate the curve's evaluation time; zero the camera's own
  location first, because the constraint adds the path position to
  it (three-d-animation-rigging.md).
- Use a **Track To** or a separate aim object for look direction, as
  `scripts/build-tower-block.py` does (aim at a point 70 m up)
  [S40]. Animate the aim on its own curve so the look can lag the
  motion; a camera that looks exactly along its path feels like a
  train on rails. [judgment]
- Ease in and out of the move with the curve's evaluation f-curve;
  a straight linear move reads as digital. [judgment]
- Add a very small noise to the camera (a Noise modifier on the
  location and rotation f-curves, a few centimetres and a few
  hundredths of a degree) only for a handheld or helicopter feel; a
  drone aerial is smoother. [judgment]
- **Trap**: a path built in the viewport at a different scale from the
  scene. Test the path in metres by reading the camera's location at
  frames 1, 100 and 375 in the job log.

## 3. Lens and scale

- **Decision rule**: 24 to 35 mm for an establishing wide, 50 to 85
  mm to compress a skyline into layers, 100 mm or more only for
  a distant detail. The default focal length is 50 mm on a 36 mm
  sensor on 5.3.1 [S40]; set it deliberately. [judgment]
- Longer focal lengths shorten the field of view and compress
  depth; short lengths see more at once [S412].
- **Lens shift** moves the vanishing points without tilting the
  camera [S412]. For a tower seen from the ground, shifting the
  frame up keeps the verticals parallel and avoids a tower that
  leans back; this is the architectural look. [judgment]
- **Clip**: the default Clip End is 1,000 m on 5.3.1; objects beyond
  it are not directly visible but still affect the image indirectly
  through light [S40][S412]. A skyline 5 km away is cut off. Set it
  past the farthest tower (10,000 m for a 5 km view), and keep Clip
  Start no smaller than needed (0.5 to 1 m for aerials) to preserve
  depth precision. [judgment]
- **Scale cues** that make a big thing feel big: cars and people
  where the frame allows; lights on cranes and spires; haze that
  deepens with distance (city-sky-light-atmosphere.md); repeated
  windows that shrink with distance; and birds or aircraft crossing
  at different sizes. [judgment]
- **Trap**: a flat, even detail across the whole frame. A real
  aerial has sharp foreground, softer mid-ground, and hazy
  distance.

## 4. Depth of field across a city

- Depth of field is controlled by the focus point (an object or a
  distance), the F-Stop ratio and the blade count; lower F-Stop
  values give a strong effect [S412].
- **Decision rule**: shallow depth of field makes a city look like a
  scale model, the miniature effect. For a real-scale aerial, keep
  the focus at infinity or on the skyline with an f-stop of 8 or more
  so everything is sharp, and let haze give depth. Use shallow
  depth of field only where a foreground object, a rooftop or a
  bird, must separate from the city. [judgment]
- Set the focus on an object (a tracked empty on the hero tower) and
  not on a distance number, so a path change does not lose the
  focus. [judgment]
- Real-lens depth of field in the render engine costs more samples in
  the blurred areas. If it is needed only as a soft look, add it in
  the compositor from the Z pass (`use_pass_z`) at lower cost and
  with a mask that protects edges [S40]; check halos at tower edges.
- **Trap**: aperture and focal length confused with the "feel" of a
  shot. Document them in the job note; the producer may ask to change
  one in review.

## 5. Motion blur

- 5.3.1 has motion blur off by default, with a shutter of 0.5 (a
  180 degree shutter at the frame rate) [S40]. Enable it for a
  moving camera; without it a 30 m/s flythrough strobes.
- Motion blur on moving instances (cars, boats) uses the instance's
  id, which Instance on Points keeps from the points [S406].
- Cycles motion blur costs memory and time through extra BVH steps
  (`BVH Time Steps` speeds the render at the expense of memory)
  [S403].
- **Decision rule**: render blur from the camera for any move over 5
  m/s; skip it on a locked shot. For fast pans, shorten the shutter
  to 0.25 to keep towers readable. [judgment]
- **Trap**: a vector blur in the compositor on a scene with moving
  cars and a still camera blurs the whole frame wrongly. Prefer the
  render engine's blur for cars.

## 6. The hero frame

- A hero frame is a still the client will see at poster size.
  Render it at the final size with more samples than the film
  (city-render-cost.md), choose the time of day for the light (the
  hour after sunrise or before sunset), and compose with leading
  lines (the spine road, the coast) pointing at the tower the client
  owns or the landmark of the city. [judgment]
- Rule of thumb: one dominant tower, two supporting, and negative
  space for the headline and the logo. For Arabic copy, leave the
  space on the right, since the eye starts there (arabic-and-uae.md).
  [judgment]
- Check the frame against references of real aerials of Gulf
  skylines by viewer; the agent reports measures and states what it
  could not see (judging-a-finish.md).

## 7. Previews that cost nothing

- Block the move in the viewport shading Solid or in an EEVEE
  wireframe playblast at 1/4 resolution before any Cycles frame.
- Render frames 1, middle and last at final settings first: they
  give the time per frame for the estimate and expose clipping and
  memory (render-engines-and-cost.md).
- Always render a still of the first frame of the hero tower with
  the focus helper visible in a debug pass, to see where the focus
  point is.

## Which approach fits

Say which approach was chosen, why, and why the near ones do not
(LEDGER 4gx).
- **Aerial reveal on a curve**: fits a city introduction.
  **Street-level move**: fits a district or product-in-place story;
  it needs the near LOD. **Locked hero frame**: fits a poster.
- **Wide lens with lift**: fits establishing. **Long lens**: fits
  layered, compressed skylines. **Shift**: fits towers from the
  ground; it does not fit a shot that must tilt.
- **Deep focus plus haze**: fits real-scale aerials. **Shallow
  focus**: fits separating a foreground subject only.
- **Render motion blur**: fits camera and cars. **Compositor vector
  blur**: fits a static scene with a camera move only.

## Quality gate

The job note holds the shot table (start, end, height, speed in m/s,
duration, frames), focal length, sensor, shift, clip start and end,
f-stop and focus object, shutter, and three test frames with their
times.
