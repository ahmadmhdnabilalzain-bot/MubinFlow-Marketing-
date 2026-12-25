# Camera and lens language

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Read to choose sensor size, focal length, lens family, aperture and
camera movement for a shot, and to turn the choice into words a video
model obeys. Light: [light-design.md](light-design.md). Size and angle:
[angle-and-meaning.md](angle-and-meaning.md). Format, frame rate and
shutter: [format-and-look.md](format-and-look.md).

Citations [S-p1-1] to [S-p1-8] are listed at the end. Judgement is
marked [judgment]. Optics figures are computed from the stated sensor
width and the pinhole formula [S-p1-8].

## The order of decisions

1. Fix what the shot must mean (see angle-and-meaning).
2. Fix the look of the whole film once: sensor size, lens family.
3. Pick the focal length for the distance you want and the
   perspective you want; pick aperture last, for depth of field.
4. Pick the movement; one move per shot, motivated by the story.
5. Write the words (last section). Done when each row of the shot
   list names sensor, focal length, family, aperture and movement.

## Sensor size and what "35 mm" means

Focal length means nothing without the sensor width. The same 35 mm
lens is a normal view on one sensor and a wide view on another.

- Super 35 (ARRI ALEXA 35, 27.99 x 19.22 mm; film gate 24.89 x
  18.66 mm): the cinema default for 100 years. [S-p1-1][S-p1-2]
- Full frame and large format (ALEXA Mini LF, 36.70 x 25.54 mm; stills
  full frame 36 x 24 mm): about 1.4x wider for the same lens, and
  shallower depth of field at the same T-stop. [S-p1-1]
- 65 mm (ALEXA 65, 54.12 x 25.58 mm): the "big picture" tier for
  landscapes and hero product; 2x the Super 35 width. [S-p1-1]
- Phone main camera: a tiny sensor; depth of field is deep and
  shallow focus is software. A "shallow" look from a phone is a fake.

Rule: a model asked for "35mm" gives a look, not a measured field of
view. Write the look you want (see the words section), not the maths.
[judgment]

## Horizontal field of view by focal length

Computed for a 24.89 mm wide Super 35 frame, and for 36 mm full frame.

- 14 mm: S35 83 deg, FF 104 deg. 18 mm: S35 69, FF 90.
- 25 mm: S35 53, FF 72. 35 mm: S35 39, FF 54.
- 50 mm: S35 28, FF 40. 85 mm: S35 17, FF 24.
- 135 mm: S35 11, FF 15. 200 mm: S35 7, FF 10.

Use: to match a lens on another sensor, keep the field of view, not
the number. 35 mm on S35 is 39 degrees; the same view on full frame is
about 50 mm. [S-p1-8]

## What each focal length says (Super 35)

Perspective comes from camera distance; field of view from the lens.
A longer lens at a longer distance flattens depth; a wide lens close
stretches it. [S-p1-8]

- 14 to 18 mm (ultra wide): space, scale, unease. Close subjects
  stretch at the edge; a face closer than 1 m looks distorted. Use for
  rooms, vehicles' interiors, a dwarfed character. Keep faces and
  furniture away from the frame edge. [judgment]
- 21 to 27 mm (wide): the storyteller's lens; places and people in
  one frame, strong depth in a walking shot, safe for faces from 1.5 m
  and over. Default for a hero walkthrough. [judgment]
- 32 to 40 mm (normal for S35): closest to how the eye reads a scene;
  honest, neutral, documentary; the default for dialogue masters and
  food on a table. [judgment]
- 50 to 65 mm (short tele): the flattering face lens; calm
  intimacy, product on a plinth, no distortion. [judgment]
- 75 to 100 mm (portrait): compresses background, isolates the
  subject, softens the setting; beauty, jewellery, fragrance, and
  glances across a crowd. [judgment]
- 135 mm and over: compression to the point of stacking planes
  (a city skyline pressed behind a figure, traffic stacked), surveillance
  and longing; needs distance (a 135 mm head and shoulders is shot
  from about 4 m). [judgment]

Depth of field, computed (circle of confusion 0.025 mm for S35,
0.030 mm for full frame):

- 50 mm, T2.8, subject at 3 m, S35: sharp from 2.77 to 3.27 m (0.5 m).
- 50 mm, T2.8, 3 m, full frame: 2.73 to 3.33 m (0.6 m).
- 85 mm, T2, 2 m, S35: 1.97 to 2.03 m (5 cm: one eye sharp, not two).
- 35 mm, T1.4, 1 m, S35: 0.97 to 1.03 m (6 cm).
- 25 mm, T4, 3 m, S35: 2.03 to 5.73 m (3.7 m, a whole room).
- 18 mm, T5.6, 2 m, S35: 1.08 m to about 14 m (deep focus).

Rule: pick aperture for how much of the subject must be sharp, then
add light to expose it. Under 10 cm of sharp zone on a person is a
focus risk; budget extra takes (takes-and-attempt-budget). [judgment]

## Lens families

A family is chosen once for the film; change it only for a reason
(a flashback, a dream, a different world). [judgment]

- Spherical modern (Zeiss Master Prime, Leica Summilux-C, ARRI
  Signature Prime): high contrast, clean, even across the frame,
  round out-of-focus discs. The "clinical" and luxury choice;
  demands good production design because it hides nothing. [S-p1-3]
- Spherical character (Cooke S4/i, Panavision Primo): a gentle
  roll-off in contrast, warm skin, a rounded bloom on highlights;
  the "Cooke look". The default for food, hospitality and people.
  [S-p1-3][judgment]
- Anamorphic (Panavision C-series, Hawk V-Lite, Cooke Anamorphic/i,
  ARRI Master Anamorphic): the image is squeezed 2x onto the sensor
  and stretched back. Signs: oval out-of-focus discs, horizontal blue
  or amber flares across lights, a touch of barrel distortion at the
  edges, a cinematic 2.39:1 frame. Shallower apparent depth: a 50 mm
  anamorphic frames about like a 25 mm across and a 50 mm up and down.
  [S-p1-3][S-p1-4]
- Vintage (Cooke Speed Panchro, Zeiss Super Speed, Canon K35,
  Baltar): lower contrast, soft corners, halation round highlights,
  flare. Use for period, nostalgia and warmth; use sparingly on
  product work that needs crisp edges. [judgment]
- Probe, macro and tilt-shift: texture close-ups (grain of leather,
  steam on a cup); a tilt-shift gives miniature depth. Always a
  composite or filmed route; models do not hold them reliably.
  [judgment]

Choose by brief: heritage or craft brand: Cooke-type or vintage;
tech or luxury: modern spherical; a story with scale: anamorphic.

## Movement

One move per shot. Done when the reason is writeable in four words.

- Locked off: authority, proof, calm. Default for product heroes.
- Handheld: immediacy, tension; tolerable for 3 to 6 seconds at a
  time in a 9:16 social film. Wrong for luxury and regulated work.
- Steadicam or gimbal: smooth following; a walk at 1.2 m a second.
- Dolly or track: the camera travels with the subject; speed matches
  the subject's. A push-in from wide to medium takes 3 to 5 seconds.
- Crane or drone: reveal and scale. A 6 to 10 second rise; a drone
  needs a permit in the UAE (see uae.md).
- Rack focus: a shift of attention; one change in a shot, 0.5 to 1.5
  seconds. Needs a lens with a long focus throw. [judgment]
- Whip pan and crash zoom: effect moves; once in a film, never in
  luxury work. [judgment]

Hold half a second at each end of a move for the cut. [judgment]
Speed of a move is also the speed of the subject: a slow dolly on a
fast subject reads as drift. Name speed in seconds, not adjectives.

## Words a video model obeys

The video models take shot language as a crew uses it. See the
`generation-specialist` file `frameworks/camera-and-motion-words.md`
for the supported lexicon, and `frameworks/film-prompt-anatomy.md` for
the order of a prompt. This file gives the translation.

- Focal length: write the effect and a lens name, not a number alone.
  "A wide 24 mm lens, deep focus, the table and window both sharp".
  The number steers; the effect makes it hold. [judgment]
- Depth: "shallow depth of field, background a soft blur, one eye in
  focus" or "deep focus, everything sharp". Never ask for a T-stop; a
  model has no iris. [judgment]
- Family: "anamorphic lens, oval bokeh, a horizontal blue flare from
  the window, slight barrel distortion at the edges". Vintage: "soft
  vintage lens, halation round the lamps, lifted blacks".
- Movement: "a slow push-in from medium to close-up over 5 seconds;
  the camera does not otherwise move" (one move, a distance, a speed,
  an end state). Say what is still.
- Sensor and format: "35 mm film look", "large-format look"; these
  steer grain and softness only; they do not change the real frame.
- Routes: a rack focus, a handheld run, a whip pan and a full orbit
  smear in most families. Plan these as a composite, or a filmed shot,
  or cut them in the edit (generation-specialist `playbooks/
  composite-or-generate.md`). [judgment]

## When the standard move is wrong

- Anamorphic for a 9:16 post: the squeeze, flare and 2.39 frame are
  lost in a vertical crop. Use spherical and spend on light.
- A long lens for a small room: no distance exists. Use 25 to 32 mm
  and place the subject, or build the room as a plate.
- Shallow focus for a product with a label: the label softens.
  Stop down to T4 or deeper, or shoot a focus stack.

## What to check first when a shot looks wrong

1. Distortion at the frame edge: lens too wide, subject too close.
2. Face looks flat or fat: lens too long or too wide for the distance.
3. Focus misses: depth under 10 cm; open the shot or add takes.
4. A look changes between shots: the family or sensor changed.

## Camera settings, read from the maker today (2026-12-14) [S12710]

ARRI's own pages for the two cameras this file names. A producer
writes these into the camera brief; the rental house confirms its
own body and firmware.

- ALEXA 35: Super 35 sensor, 4608 x 3164 photosites, 27.99 x 19.22 mm,
  6.075 um pitch; 0.75 to 120 fps depending on format; 17 stops of
  dynamic range; EI 160 to 6400 with an Enhanced Sensitivity option;
  ARRIRAW, LogC4 and AWG4 in the ACE4 colour chain.
- ALEXA Mini LF: 4448 x 3096 photosites, 36.70 x 25.54 mm, image
  circle 44.71 mm, 8.25 um pitch; 0.75 to 90 fps; 14+ stops from EI 160
  to 3200 in 1/3 stops; base EI 800; electronic shutter 5.0 to 356
  degrees; ARRIRAW or ProRes 4444 XQ, 4444, 422 HQ. Its S35 modes
  (3.4K 3:2, 3.2K 16:9, 2.8K) crop the sensor; a lens made for S35 may
  vignette on the LF open gate.
- Read-out rule: choose the recording mode for the delivery frame
  first (16:9, 2.39:1, 1:1), then the lens whose image circle covers
  it. A 2.39:1 mode on the LF is 4448 x 1856, so the crop is already
  in the sensor, not in the edit.
- Base EI 800 is where noise and range are balanced; going to EI 3200
  buys about two stops of light and costs shadow detail. Rate
  the shot in the dark by what the client will accept, then test.
  [judgment]
- A phone or mirrorless body is a different brief: check its own
  page for sensor size, rolling shutter and log profile before
  quoting a look.

## Traps

- Quoting a focal length across sensors without the field of view.
- Choosing a lens family after the camera is booked: the rental list
  then decides the look. Fix the family in the look book first.
- Writing "35 mm" in a prompt and expecting a measurement.
- Open gate on a vertical film: the frame is thrown away at export;
  pick the mode that frames 9:16 when held on its side.
- Anamorphic booked for a social-only job.

## Choosing

- **Super 35 with a character spherical set** fits hospitality, food
  and people films that need warm skin. Not a product that needs
  hard edges at every corner: use a modern spherical set.
- **Large format with a modern spherical set** fits a luxury or
  landscape hero where depth falls off gently. Not a small room or
  a tight budget: the lens set and the media cost more, and the depth
  is too thin for a moving subject.
- **Anamorphic** fits a cinema or wide-screen brief for 2.39:1. Not a
  9:16 post, as the squeeze and flare are lost in the crop.
- **Vintage** fits period and nostalgia. Not a regulated or
  precision product: the soft corners read as a fault.
- **Generated look only** fits a brief with no shoot day; it fits no
  brief that promises a real place.

## Sources used in this file

- [S-p1-1] ARRI, ALEXA 35, Mini LF and 65 sensor data sheets.
- [S-p1-2] Academy and SMPTE camera aperture dimensions for 35 mm film.
- [S-p1-3] Manufacturer descriptions of Cooke, Zeiss, Panavision and
  Hawk lens families.
- [S-p1-4] Panavision, anamorphic squeeze ratio and look.
- [S-p1-8] The thin-lens and field-of-view formulae, with the
  depth-of-field formula (hyperfocal distance) in the ASC manual.
