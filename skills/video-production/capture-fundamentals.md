# Capture fundamentals: exposure, sensor, focus, range, codec

Read when briefing a person who films, choosing a camera or phone
mode, or judging why footage looks wrong at capture. The agent writes
the settings into the shot list and checks the watching note and code figures;
a person
sets the camera. What happens after capture (grade, edit, export,
delivery files) belongs to the `video-editing` pack and
[platform-specs](../platform-specs/SKILL.md). Shutter, frame rate and
flicker: [camera-movement-and-lenses.md](camera-movement-and-lenses.md)
(one home; not repeated here). Light: [light.md](light.md).

Verified: 2026-12-06. Craft is [judgment] unless a source tag says
otherwise.

## The exposure triangle and what each corner costs

Exposure is controlled by aperture, shutter speed and ISO; each also
has a side effect: aperture sets depth of field, shutter speed blurs
or freezes motion, ISO adds noise when raised [S44][S45].

- **Aperture** (f-number): a large opening (small number, f/1.8)
  lets in more light and gives a shallow depth of field; a small one
  (f/16) gives more of the scene in focus [S44]. Cost of wide: a
  thin focus zone that misses a moving face; cost of narrow: less
  light, so a higher ISO or slower shutter. A phone's aperture is
  fixed; it changes depth of field only by distance and software
  blur (see [camera-movement-and-lenses.md](camera-movement-and-lenses.md)).
- **Shutter speed**: set by the frame rate and the lamps, not by
  exposure (the rule is in the camera file linked above); so in video
  the corner that moves is ISO, or the light. [judgment]
- **ISO**: a lower ISO gives a cleaner image; a higher one makes the
  sensor more sensitive and brings noise [S44]. Cost of high ISO:
  noise in shadows and smeared detail. Rule: in video the shutter
  and aperture are set by the story, so add light before raising
  ISO. [judgment]
- A stop is a doubling or halving of light; a change in one corner
  is balanced by another [S44]. For video the order of use is: set
  frame rate and shutter, set aperture for the depth you want, then
  move ISO, then add or remove light, then use an ND filter outdoors.
  [judgment]
- ND filter: holds a slow shutter and a wide aperture in bright sun
  where the camera has no ND built in; cheap and often forgotten in
  the UAE's midday light. [judgment]
- Phones and the triangle: the phone's app sets ISO and shutter
  itself unless a pro camera app is used; tap to expose and hold to
  lock ([light.md](light.md)). Write "lock exposure on the face" rather
  than numbers for a phone brief.

## Sensor formats and crop factor

- Sensor size changes the angle of view for the same lens and the
  depth of field for the same framing. Full frame has a crop factor
  of 1; many mirrorless and cinema cameras are about 1.5 to 1.6;
  Micro Four Thirds is 2 [S46]. A 50 mm lens on a crop-1.5 sensor
  frames like about 75 mm on full frame. [S46]
- A larger sensor gives a shallower depth of field at the same
  framing and aperture and better low-light noise; a smaller sensor
  (a phone) gives more in focus and more noise in low light.
  [judgment]
- Quote lens figures as 35 mm equivalents when you tell a person
  what to use (as for phones in
  [camera-movement-and-lenses.md](camera-movement-and-lenses.md));
  name the sensor only when the camera is a known model.
- Video mode may crop the sensor further (a 4K crop, a high-frame-rate
  crop, stabilisation crop): check the camera's spec page when a wide
  shot matters. [judgment]

## Focus: modes, pulling and transitions

- Modes: single or one-shot focus locks once (a product on a table);
  continuous follows movement (a person walking); manual holds a set
  distance (a locked-off tabletop, a macro). Face or eye detection
  keeps a speaker sharp but hunts when two faces share a frame.
  [judgment]
- On a phone: tap to focus and hold to lock focus and exposure
  together ([phone-shooting.md](phone-shooting.md)); lock before a
  pour, a reveal or a recorded line.
- A focus pull moves focus from one subject to another inside a shot;
  a focus transition does it slowly (a rack from a foreground bag to
  a cup behind it). Use it to move attention without a cut; it needs
  a focus zone thin enough to show the change (a longer lens, a wider
  aperture, a closer subject) and a marked start and end distance.
  [judgment]
- Plan each pull as two numbers: where focus starts and ends, and the
  seconds between them (1 to 3 for a calm move). Write it in the shot
  row: `Focus: bag, then cup, 2 s`.
- A phone's Cinematic mode can change the focus point after capture
  but fails on hair, glass and fine edges
  ([camera-movement-and-lenses.md](camera-movement-and-lenses.md)).
- Whether the focus lands on the eyes or the pour: ask the watching note and
  measure sharpness in code; whether a pull feels smooth is `viewer-or-check`.
- Failure modes: focus on the background wall (the phone chose the
  contrast), breathing (the picture grows during a pull), hunting in
  low light. Fix: lock focus, add light, switch to manual or a
  closer subject.

## Dynamic range, highlight retention and noise

- Dynamic range is the span from the darkest detail to the brightest
  a camera records before it clips. A phone shot with a bright window
  and a dark room exceeds it: either the window clips to white or the
  room goes black. [judgment]
- Highlight retention: clipped white carries no detail and cannot be
  restored; shadows can be lifted but bring noise. Rule: protect the
  highlights, then lift the shadows with light. Expose so that the
  brightest part you care about (a white cloth, the sky in the window)
  keeps a trace of detail, measured in code as not clipped. [judgment]
- Fix the scene, not the camera: close the curtain a little, move the
  subject, add a reflector on the dark side, or choose a time when
  the window is not the brightest thing in the frame
  ([light.md](light.md)).
- HDR video on a phone records more range for HDR screens and a
  tone-mapped version for others [S27]; turn it off for a clip that
  must match a bright and a dark shot and be graded to one look.
  [judgment]
- Noise shows first in dark areas of a high-ISO or digitally-zoomed
  image and is worse after compression; the fix at capture is light.
  Judge it by code noise figures and the watching note.

## Codec, bit depth and chroma subsampling at capture

Capture settings decide how much latitude the edit has; the
delivery files are in the `video-editing` pack.

- Recording formats: an iPhone records in HEVC (High Efficiency) or
  H.264 (Most Compatible) by default, and on supported Pro models in
  Apple ProRes, with HDR or Log encoding [S39][S40]. ProRes files
  are much larger, and ProRes does not run in Cinematic, Time-lapse
  or Slo-Mo modes [S40].
- Bit depth: 8-bit records 256 levels per channel and bands in smooth
  skies and skin when graded hard; 10-bit records 1,024 levels and
  grades far better. Apple's ProRes 422 family is 10-bit with 4:2:2
  sampling [S41]. [judgment]
- Chroma subsampling: 4:2:0 keeps one colour sample for four pixels,
  4:2:2 one for two, 4:4:4 for every pixel. 4:2:0 is enough for
  plain delivery; hard grading, keying and fine coloured text need
  4:2:2 or more. [judgment]
- Log encoding records a flat image with more range; it must be
  graded back; it is wrong for a clip that goes straight to a phone.
  [S39][judgment]
- When to choose: ordinary short-form on a phone: 1080p, one frame rate. A
  graded brand film, a green-screen shot or a
  product with a critical colour: ProRes or the camera's 10-bit mode
  with a storage plan (a minute can run to gigabytes [S40]).
  [judgment]
- The agent writes the format into the shot list as `Format: ProRes
  422 HQ, 1080p, 30 fps` only for a known model; otherwise "highest
  quality the phone offers, 10-bit if available". Card or storage size
  and a transfer plan are on the call sheet
  ([preproduction.md](preproduction.md)).

## What to check first when footage looks wrong at capture

1. Is the main subject exposed (code luma figures, the face as a mid-tone)?
2. Is anything important clipped (white cloth, window)?
3. Is focus on the subject (code sharpness and the watching note)?
4. Is ISO or digital zoom adding noise (look at the shadows)?
5. Is the format the one the brief asked for (frame rate, codec)?
6. Motion, flicker and sound faults: `viewer-or-check`, with the
   shutter and flicker rule in
   [camera-movement-and-lenses.md](camera-movement-and-lenses.md).

## Worked mini-example (Rimal Roastery, packing-room shoot)

Window to the left, white wall right, LED ceiling lights off. The
bag's white label and the dark roasted beans sit in one frame: expose
for the label's trace of detail, lift the beans' side with a white
board. For buyers who cannot tell how old their shop coffee is (aim: they check
the date and order), lock focus on the roast date; a 2-second pull from the bag
to
the cup at the end: `Focus: bag, then cup, 2 s`. Format: 1080p at 30 fps on the
client's phone, one frame rate for the whole day; the brand film
the owner may want later would need a 10-bit mode and a storage
plan. Done when the watching note reads the date and code figures show the
label unclipped and the cup sharp.

## Choosing

Deepened 2026-12-14. The numbers behind these choices are in
camera-movement-and-lenses.md and light-numbers.md.

- Exposure in video: frame rate and shutter first, aperture for the
  depth you want, then ISO, then light, then ND outdoors; not ISO
  first.
- A person speaking at f/2 or wider: more distance from the
  background and a still head; not a bigger aperture.
- A log or flat profile: only when the edit includes a grade and a
  10-bit file; not for a quick social cut on a phone.
- Footage that looks wrong: run the "check first" list in the order
  given; not a fix in the edit.
- Near alternative: a 1080p standard profile for a social cut
  and grade lightly, when no colourist is involved.
