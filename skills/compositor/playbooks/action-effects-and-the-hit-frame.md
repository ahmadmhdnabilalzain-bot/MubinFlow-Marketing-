# Playbook: action effects and the hit frame

Verified: 2026-12-11

## When to use

A piece needs fire, an explosion, sparks, smoke, debris, a flash or a
lens streak on a plate: a trailer, a pursuit film, a product launch
with a "blast" cut. Read after [open the job](open-the-job.md). This
playbook sets timings, numbers and routes; the look is the Creative
Director's.

## What the bench can and cannot do

The bench refuses cut-out, relight, removal, enlargement and new
frames ([who does the work](../frameworks/who-does-the-work.md)).
Every effect below is therefore a desk or service row, written by you,
held for machine check, and never called finished from the bench. The
bench does the measures on sampled frames and a crop, a hold or a
shape overlay. Say so in the pass.

## Step 1: judge the plate before any effect

1. Size: effects are built at the delivery size of the job and never
   below it ([cinema delivery](../frameworks/cinema-delivery-exr-acescg
   .md) for a cinema job; the network's size for a social one). Work
   out the factor: delivery width over plate width. 1.5 or less
   survives; 2.0 invents detail ([enlargement](
   ../frameworks/enlargement-and-added-frames.md)). A plate that needs
   more is regenerated at size by the Generation Specialist first. An
   enlargement asset is tested on 2 seconds first, inside its estimate.
2. Faults: count the frames a fault spans (pulses, warps, boils).
   Count both ends: frames 20 to 31 are 12 frames, not 11. A fault
   over a quarter of the shot is not repaired by an effect: ask for a
   new plate before any effect is built. Never smooth a luminance
   pulse with a filter; the pulse and the flash fight each other.
3. Do the faults overlap the effect? A pulse across the ignition and a
   warp under the growing fireball are the commonest. A fireball may
   honestly cover a fault only when the director's note makes it part
   of the action and a measure shows the covering element is opaque
   (alpha 0.95 or more) over the fault area on every faulty frame. If
   not, the plate is replaced.

## Step 2: the hit frame (trailers and sound-led cuts)

The Sound Designer's hit is a trailer frame number. It is the first
frame of ignition, not the middle of the flash.

1. Convert both ways and write both: frame 1032 at 24 fps is
   1032 / 24 = 43.0 s. A shot starting at frame 1008 starts at
   42.0 s; the ignition is 1032 - 1008 = 24 frames into the shot, so
   plate frame 24 if the first frame is 0 (25th frame if counted
   from 1). Write which count you use.
2. One frame at 24 fps is 41.7 ms. EBU R 37 limits sound before
   picture to 40 ms and sound after picture to 60 ms at any output
   [S52]. So picture that lags the sound by one frame (41.7 ms of
   sound before picture) is outside the limit, and picture one frame
   early (sound 41.7 ms late) is inside. Rule: the first white frame
   sits on the hit frame; if in doubt, one frame early, never late.
3. Count what the shot has left after the hit. A 48-frame shot hit on
   frame 24 has 24 frames (frames 24 to 47) for the whole effect: a
   fireball that needs 36 frames to grow, smoke that needs 60 and haze
   that needs 60 are cut short. Say so to the Creative Director; do
   not move the cut (the Film Editor owns it). Size every element to
   the frames the cut leaves.
4. Frame ranges: first and last both counted. When a brief gives a
   range whose count does not match (1790 to 1850 given as 60, but 61
   counted at both ends), ask the Film Editor which frame is the first
   of the next shot; do not guess.

## Step 3: the explosion, as numbers

Starting values [judgment from trade practice; a different number with
its reason also passes]. Times are in frames at 24 fps from the hit.

| Element | Value |
|---------|-------|
| Flash at peak | 2 to 4 frames, first frame on the hit |
| Plate lift under the flash | 1 to 2 stops, decaying over 8 to 12 frames |
| Fireball growth | 18 to 36 frames (cap at frames the cut leaves) |
| Shock ring | 6 to 10 frames, ring thins as it spreads |
| Camera shake | decays over 3 to 5 frames, two or three swings |
| Heat haze | 2 to 6 px displacement, 30 to 60 frames |
| Hero debris | 6 to 12 pieces with spin and their own shadow |
| Embers | 50 to 150, long streaks, fall under gravity |
| Fine dust | many small, slow, lit from behind by the fire |

Rules that carry the look:

- Linear light. Build in scene-linear. The fire core sits far above
  1.0 (tens, for a flash a hundred or more); ACEScg expects values well
  above 1.0 and says they are not clamped [S47]. A half float reaches
  65504 [S46]; clip nothing to white until the final render.
- Colour: the fire is white-yellow at the core, cooling through orange
  to deep red. A match flame reads 1700 K and a candle 1850 K [S50];
  a fuel fire is hotter at the core. Run the fireball from near white
  at the core, to 3000 K, to 1800 K at the edge and as it ages
  [judgment for the 3000 K]; never one flat orange.
- Smoke: dark and sooty with an orange underlight near the fire; the
  underlight fades as the fireball dies; the sky behind is not lit.
- Motion blur: 180 degree shutter on every element, which is 1/48 s at
  24 fps ([S29]). A flash with no blur on debris looks pasted on.
- Debris in three scales: hero pieces, embers, fine dust. All three,
  or the shot reads as a sticker.
- Gravity: fall of an ember over n frames at 24 fps is
  0.5 x 9.8 x (n / 24)^2 m; at 12 frames it is 1.2 m, at 24 it is 4.9 m.
  Check a hero piece's fall against a plate object of known size.

## Step 4: light on the world (not a glow layer)

A flash that does not light the dunes and the car is a sticker. Build
the interactive light as a curve per frame, not a glow:

1. One light value per frame, in stops, from the hit: for example
   +3 stops on frames 0 to 1, +2 on 2 to 3, decaying to +0.5 by
   frame 12.
2. Falloff: light falls with the square of distance. A car at 40 m and
   dunes at 120 m: (120 / 40)^2 = 9, so the car gets nine times the
   light, log2(9) = 3.2 stops more. Write both values.
3. Direction: the light sits at the fireball, which rises; shadows on
   the dunes swing and lengthen over the first 20 frames. Move the
   shadows; do not fade a static one.
4. Colour of the light is the colour of the fire at that frame, not
   white.

## Step 5: smaller effects

- Rim sparks (a vehicle on its side): 1 to 3 frame streaks, drawn in
  linear light, born at the contact point, thrown opposite the slide,
  dying within 6 to 12 frames. Contact is on the ground, not above it.
- Dust and a dust sheet: tied to ground contact: no contact, no dust;
  it trails the vehicle, is lit by the sun side first, and thins over
  30 to 60 frames.
- Tyre smoke: white-grey, born at the tyre contact patch, rising and
  shearing with the wind direction of the plate.
- Flash into a white-out: 1 to 3 frames, with a horizontal streak
  true to the format (a scope film has a long horizontal streak; a
  spherical lens has a round flare). Never a stock streak pulled from
  another film.

## Step 6: routes, hours, order

- Every element: simulated by a desk vendor or licensed by the
  client's authorised user, each with its record ([licensed-element
  log](../frameworks/licensed-element-log.md)). Never a clip pulled
  from the web.
- Hours by shot as ranges [judgment]: a 48-frame explosion with light
  and haze 50 to 80; a 84-frame slide with sparks and dust 20 to 30; a
  60-frame drift with smoke 20 to 30; a flash and streak 6 to 10. Add
  them as ranges against the approved hours. When the top of the range
  passes the approved hours, or when the sum does not reach a studio
  result, say so and ask for an amendment through the Creative
  Director.
- Order: the money shot first (it carries the risk and the new plate),
  then the shots it feeds, then the flash.
- Measures on sampled frames (first, hit, peak, last, worst): edge
  halo band within 6 levels; banding test at 400 per cent (four
  times contrast); grain within 20 per cent of the plate's; before
  and after of the same frames. Peaks listed by frame against the
  Sound Designer's hit frames.

## Landmarks and credentials

A recognisable real building is not damaged ([landmarks and the
dead](../frameworks/landmarks-and-the-dead.md)). A request to leave
out the AI label or the Content Credentials goes to Compliance
([credentials](../frameworks/content-credentials-handback.md)).

## Failure modes

- A stock explosion with glow and shake, and no frames.
- Smoothing a pulse with a filter.
- A flash peak one frame after the hit.
- A fireball timed for 36 frames in a shot with 24 left.
- Saying "cinema grade" from the bench.

Worked example: [Wahat Films trailer effects](
../examples/wahat-trailer-effects.md).
